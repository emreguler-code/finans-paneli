<?php
if (!isset($action)) {
    http_response_code(404);
    exit();
}
function planInfo(array $e): array
{
    if (isset($e["plan"]) && is_array($e["plan"])) {
        return $e["plan"];
    }
    $value = json_decode($e["plan_json"] ?? "null", true);
    return is_array($value) ? $value : [];
}
function planDate(string $first, int $index): string
{
    $d = new DateTimeImmutable($first);
    $month = $d->modify("first day of this month")->modify("+$index month");
    return $month
        ->setDate(
            (int) $month->format("Y"),
            (int) $month->format("m"),
            min((int) $d->format("d"), (int) $month->format("t")),
        )
        ->format("Y-m-d");
}
function planParts(int $amount, int $count): array
{
    if ($count < 1 || $count > 36 || $amount < $count) {
        throw new DomainException(
            "Taksit sayısı 1–36 ve her taksit en az 1 kuruş olmalı.",
        );
    }
    return array_map(
        fn($i) => intdiv($amount, $count) + ($i < $amount % $count ? 1 : 0),
        range(0, $count - 1),
    );
}
function insertPlanEvent(
    PDO $db,
    array $v,
    string $key,
    array $meta,
    string $reason = "",
): int {
    global $actor;
    $v["plan_json"] = json_encode($meta, JSON_UNESCAPED_UNICODE);
    $db->prepare(
        "INSERT INTO fin_events(request_key," .
            implode(",", array_keys($v)) .
            ",created_by) VALUES(" .
            implode(",", array_fill(0, count($v) + 2, "?")) .
            ")",
    )->execute([$key, ...array_values($v), $actor["id"]]);
    $id = (int) $db->lastInsertId();
    audit(
        $db,
        "event",
        (string) $id,
        "create",
        null,
        row($db, "fin_events", $id),
        $reason,
    );
    return $id;
}
function planRows(PDO $db, int $parent): array
{
    $q = $db->prepare(
        "SELECT * FROM fin_events WHERE installment_group=? ORDER BY id FOR UPDATE",
    );
    $q->execute(["plan-" . $parent]);
    return $q->fetchAll();
}
function saveInstallmentPlan(PDO $db, array $b, ?array $old): array
{
    $op = field($b, "operation", 40);
    if (
        !in_array(
            $op,
            [
                "employee_purchase",
                "employee_expense",
                "employee_advance",
                "staff_credit",
                "salary",
                "meal",
                "purchase_invoice",
                "purchase_no_invoice",
                "sale",
                "customer_return",
                "supplier_return",
            ],
            true,
        )
    ) {
        throw new DomainException("Bu işlem taksit planına uygun değil.");
    }
    $b["scheduled"] = false;
    $v = eventInput($db, $b, $old);
    if (!$v["party_id"]) {
        throw new DomainException("Taksit için cari seçin.");
    }
    $reason = $old ? field($b, "reason", 1000, true) : "";
    if ($old && empty($b["planEnabled"])) {
        throw new DomainException(
            "Mevcut planı kaldırmak için taksit sayısını bire indirin.",
        );
    }
    $count = filter_var($b["partyInstallments"] ?? 1, FILTER_VALIDATE_INT);
    $paymentCount = filter_var(
        $b["paymentInstallments"] ?? 1,
        FILTER_VALIDATE_INT,
    );
    if ($paymentCount < 1 || $paymentCount > 36) {
        throw new DomainException("İşletme taksit sayısı 1–36 olmalı.");
    }
    $partyFirst = validDate(field($b, "partyFirstDate", 10, true), true);
    $paymentFirst = validDate(
        field($b, "paymentFirstDate", 10) ?: $v["event_date"],
        true,
    );
    $parts = planParts($v["amount_cents"], (int) $count);
    $debit = in_array(
        $op,
        ["employee_purchase", "employee_expense", "employee_advance"],
        true,
    );
    if ($op === "staff_credit" && $v["payment_purpose"] === "Tahsilat") {
        throw new DomainException(
            "Tahsilat doğrudan para girişidir; taksit planı kullanılamaz.",
        );
    }
    $payTotal = $debit
        ? ($v["account_id"] || $v["card_id"]
            ? $v["amount_cents"]
            : 0)
        : $v["settled_cents"];
    $payments = $payTotal ? planParts($payTotal, (int) $paymentCount) : [];
    if ($payments && !$v["account_id"] && !$v["card_id"]) {
        throw new DomainException("İşletme ödeme kaynağını seçin.");
    }
    $paidNow = !empty($b["paymentPaid"]);
    if (
        $payments &&
        !$v["card_id"] &&
        $paidNow &&
        ($paymentCount !== 1 || $paymentFirst > date("Y-m-d"))
    ) {
        throw new DomainException(
            "Yalnız bugüne kadar yapılmış tek ödeme şimdi gerçekleşmiş sayılabilir.",
        );
    }
    $id = $old ? (int) $old["id"] : 0;
    $prior = $old ? planRows($db, $id) : [];
    foreach ($prior as $entry) {
        if (!$entry["cancelled"] && !empty(planInfo($entry)["confirmed"])) {
            throw new DomainException(
                "Gerçekleşmesi onaylanan ödeme var. Önce ödeme kaydını gerekçeyle iptal edin; seri yeniden yazılamaz.",
            );
        }
    }
    // All validation precedes mutations; caller owns the idempotent transaction.
    if ($old) {
        foreach ($prior as $entry) {
            if ((int) $entry["id"] === $id) {
                continue;
            }
            $priorMeta = planInfo($entry);
            $priorMeta["superseded"] = true;
            $db->prepare(
                "UPDATE fin_events SET cancelled=1,plan_json=?,version=version+1 WHERE id=?",
            )->execute([
                json_encode($priorMeta, JSON_UNESCAPED_UNICODE),
                $entry["id"],
            ]);
            audit(
                $db,
                "event",
                (string) $entry["id"],
                "cancel",
                $entry,
                row($db, "fin_events", $entry["id"]),
                "Seri yeniden düzenlendi: " . $reason,
            );
        }
    }
    $definition = array_intersect_key(
        $b,
        array_flip([
            "operation",
            "amount",
            "settled",
            "date",
            "time",
            "description",
            "tag",
            "account",
            "cardId",
            "paymentPurpose",
            "partyInstallments",
            "partyFirstDate",
            "paymentInstallments",
            "paymentFirstDate",
            "paymentPaid",
            "planEnabled",
            "partyId",
        ]),
    );
    $key = requestKey($b);
    $ids = [];
    foreach ($parts as $i => $amount) {
        $part = $v;
        $part["amount_cents"] = $amount;
        $part["settled_cents"] = 0;
        $part["kind"] = $debit ? "Alacak" : $v["kind"];
        $part["account_id"] = null;
        $part["card_id"] = null;
        $part["target_id"] = null;
        $part["target_card_id"] = null;
        $part["event_date"] = planDate($partyFirst, $i);
        $part["period_date"] = $part["event_date"];
        $part["due_date"] = $part["event_date"];
        $part["description"] = trim(
            $v["description"] .
                " · " .
                ($i + 1) .
                "/" .
                $count .
                " cari taksiti",
        );
        $meta = [
            "role" => "party",
            "parent_id" => $id,
            "index" => $i + 1,
            "count" => $count,
        ];
        if ($i === 0) {
            $meta["definition"] = $definition;
        }
        if ($old && $i === 0) {
            $part["plan_json"] = json_encode($meta, JSON_UNESCAPED_UNICODE);
            $db->prepare(
                "UPDATE fin_events SET " .
                    implode(
                        ",",
                        array_map(fn($k) => "$k=?", array_keys($part)),
                    ) .
                    ",version=version+1 WHERE id=?",
            )->execute([...array_values($part), $id]);
            audit(
                $db,
                "event",
                (string) $id,
                "edit",
                $old,
                row($db, "fin_events", $id),
                $reason,
            );
            $new = $id;
        } else {
            $new = insertPlanEvent(
                $db,
                $part,
                $key . "-party-" . $i,
                $meta,
                $reason,
            );
        }
        if (!$id) {
            $id = $new;
            $meta["parent_id"] = $id;
            $db->prepare(
                "UPDATE fin_events SET plan_json=? WHERE id=?",
            )->execute([json_encode($meta, JSON_UNESCAPED_UNICODE), $id]);
        }
        $db->prepare(
            "UPDATE fin_events SET installment_group=? WHERE id=?",
        )->execute(["plan-" . $id, $new]);
        $ids[] = $new;
    }
    foreach ($payments as $i => $amount) {
        $part = $v;
        $part["amount_cents"] = $amount;
        $part["settled_cents"] = 0;
        $out = $debit || $v["kind"] === "Borç";
        $part["kind"] = $v["card_id"]
            ? ($out
                ? "Kart harcaması"
                : "Kart iadesi")
            : ($out
                ? "Ödeme"
                : "Tahsilat");
        $part["operation"] = $v["card_id"]
            ? ($out
                ? "expense"
                : "refund")
            : ($out
                ? "payment"
                : "collection");
        $part["party_id"] = $debit ? null : $v["party_id"];
        // A card settlement still closes its linked payable/receivable.
        if ($v["card_id"] && !$debit) {
            $part["kind"] = $out ? "Ödeme" : "Tahsilat";
        }
        $part["scheduled"] = $v["card_id"] ? 0 : (int) !$paidNow;
        $part["event_date"] = $v["card_id"]
            ? $v["event_date"]
            : planDate($paymentFirst, $i);
        $part["period_date"] = planDate($paymentFirst, $i);
        $part["due_date"] = planDate($paymentFirst, $i);
        $part["description"] = trim(
            $v["description"] .
                " · " .
                ($i + 1) .
                "/" .
                $paymentCount .
                " işletme ödemesi",
        );
        $part["installment_group"] = "plan-" . $id;
        $ids[] = insertPlanEvent(
            $db,
            $part,
            $key . "-payment-" . $i,
            [
                "role" => $v["card_id"] ? "card" : "cash",
                "parent_id" => $id,
                "index" => $i + 1,
                "count" => $paymentCount,
            ],
            $reason,
        );
    }
    return ["id" => $id, "ids" => $ids];
}
function realizePlanPayment(PDO $db, array $b): array
{
    permit("edit");
    $id = (int) ($b["id"] ?? 0);
    $old = row($db, "fin_events", $id);
    versionCheck($old, $b);
    $meta = planInfo($old);
    if (
        ($meta["role"] ?? "") !== "cash" ||
        !$old["scheduled"] ||
        $old["cancelled"]
    ) {
        throw new DomainException(
            "Ödenebilir aktif planlı nakit/banka taksiti seçin.",
        );
    }
    $parent = row($db, "fin_events", (int) $meta["parent_id"]);
    if ($parent["cancelled"]) {
        throw new DomainException("Ana işlem iptal edilmiş.");
    }
    if (!row($db, "accounts", $old["account_id"])["active"]) {
        throw new DomainException("Ödeme hesabı arşivlenmiş.");
    }
    $date = validDate(field($b, "date", 10, true));
    $reason = field($b, "reason", 1000, true);
    $meta["confirmed"] = true;
    $db->prepare(
        "UPDATE fin_events SET scheduled=0,event_date=?,plan_json=?,version=version+1 WHERE id=?",
    )->execute([$date, json_encode($meta, JSON_UNESCAPED_UNICODE), $id]);
    audit(
        $db,
        "event",
        (string) $id,
        "realize",
        $old,
        row($db, "fin_events", $id),
        $reason,
    );
    return ["id" => $id];
}

function validatePlanStatus(PDO $db, array $old, int $cancelled): void
{
    $m = planInfo($old);
    if (!$m) {
        return;
    }
    $parent = (int) $m["parent_id"];
    if ($parent !== (int) $old["id"] && ($m["role"] ?? "") !== "cash") {
        throw new DomainException(
            "Taksit ana işlemden iptal edilir veya geri açılır.",
        );
    }
    if (!empty($m["superseded"])) {
        throw new DomainException(
            "Yeniden düzenlenen eski taksit geri açılamaz.",
        );
    }
    if (
        !$cancelled &&
        $parent !== (int) $old["id"] &&
        row($db, "fin_events", $parent)["cancelled"]
    ) {
        throw new DomainException("Önce ana işlemi geri açın.");
    }
}
function syncPlanStatus(
    PDO $db,
    array $parent,
    int $cancelled,
    string $reason,
): void {
    $m = planInfo($parent);
    if (!$m || (int) $m["parent_id"] !== (int) $parent["id"]) {
        return;
    }
    foreach (planRows($db, (int) $parent["id"]) as $child) {
        if ((int) $child["id"] === (int) $parent["id"]) {
            continue;
        }
        $meta = planInfo($child);
        if (!empty($meta["superseded"])) {
            continue;
        }
        if ($cancelled && !$child["cancelled"]) {
            $meta["cancelled_by_parent"] = true;
        } elseif (!$cancelled && !empty($meta["cancelled_by_parent"])) {
            $meta["cancelled_by_parent"] = false;
        } else {
            continue;
        }
        $db->prepare(
            "UPDATE fin_events SET cancelled=?,plan_json=?,version=version+1 WHERE id=?",
        )->execute([
            $cancelled,
            json_encode($meta, JSON_UNESCAPED_UNICODE),
            $child["id"],
        ]);
        audit(
            $db,
            "event",
            (string) $child["id"],
            $cancelled ? "cancel" : "restore",
            $child,
            row($db, "fin_events", $child["id"]),
            "Ana taksit planı: " . $reason,
        );
    }
}
