<?php
if (!isset($action)) {
    http_response_code(404);
    exit();
}
// Paginated event resource. Unlike state, this does not load the complete ledger into memory.
function eventPage(PDO $db, array $query): array
{
    $limit = filter_var($query["limit"] ?? 50, FILTER_VALIDATE_INT, [
        "options" => ["min_range" => 1, "max_range" => 200],
    ]);
    $offset = filter_var($query["offset"] ?? 0, FILTER_VALIDATE_INT, [
        "options" => ["min_range" => 0],
    ]);
    if ($limit === false || $offset === false) {
        throw new DomainException(
            "Sayfa sınırı 1–200; offset sıfır veya daha büyük olmalı.",
        );
    }
    $where = [];
    $params = [];
    $account = field($query, "account", 40);
    if ($account !== "") {
        $where[] = "(e.account_id=? OR e.target_id=?)";
        $params[] = $account;
        $params[] = $account;
    }
    $party = field($query, "party", 20);
    if ($party !== "") {
        $where[] = "e.party_id=?";
        $params[] = $party;
    }
    $kind = field($query, "kind", 40);
    if ($kind !== "") {
        $kinds = [...V2_KINDS, "Nakit avans", "Kart aktarımı"];
        if (!in_array($kind, $kinds, true)) {
            throw new DomainException("İşlem türü geçersiz.");
        }
        $where[] = "e.kind=?";
        $params[] = $kind;
    }
    $from = field($query, "from", 10);
    if ($from !== "") {
        $where[] = "e.event_date>=?";
        $params[] = validDate($from, true);
    }
    $to = field($query, "to", 10);
    if ($to !== "") {
        $where[] = "e.event_date<=?";
        $params[] = validDate($to, true);
    }
    $search = field($query, "q", 160);
    if (preg_match_all("/./us", $search) >= 3) {
        $pattern =
            "%" . strtr($search, ["=" => "==", "%" => "=%", "_" => "=_"]) . "%";
        $where[] =
            "(e.description LIKE ? ESCAPE '=' OR p.name LIKE ? ESCAPE '=' OR a.name LIKE ? ESCAPE '=' OR t.name LIKE ? ESCAPE '=' OR c.name LIKE ? ESCAPE '=')";
        $params = [
            ...$params,
            $pattern,
            $pattern,
            $pattern,
            $pattern,
            $pattern,
        ];
    }
    $fromSql =
        "FROM fin_events e LEFT JOIN users u ON u.id=e.created_by LEFT JOIN parties p ON p.id=e.party_id LEFT JOIN accounts a ON a.id=e.account_id LEFT JOIN accounts t ON t.id=e.target_id LEFT JOIN cards c ON c.id=e.card_id";
    $whereSql = $where ? " WHERE " . implode(" AND ", $where) : "";
    $count = $db->prepare("SELECT COUNT(*) " . $fromSql . $whereSql);
    $count->execute($params);
    $total = (int) $count->fetchColumn();
    $sql =
        "SELECT e.*,COALESCE(NULLIF(u.short_name,''),u.username,'Önceki kayıt') creator,p.name party_name,a.name account_name,t.name target_name,c.name card_name " .
        $fromSql .
        $whereSql .
        " ORDER BY e.event_date DESC,e.event_time DESC,e.id DESC LIMIT " .
        $limit .
        " OFFSET " .
        $offset;
    $q = $db->prepare($sql);
    $q->execute($params);
    $rows = $q->fetchAll();
    foreach ($rows as &$e) {
        $e["plan"] = planInfo($e) ?: null;
        foreach (
            ["id", "version", "amount_cents", "cancelled", "scheduled"]
            as $key
        ) {
            $e[$key] = (int) $e[$key];
        }
        foreach (
            ["party_id", "card_id", "created_by", "target_card_id"]
            as $key
        ) {
            $e[$key] = $e[$key] === null ? null : (int) $e[$key];
        }
        $e["party_effect"] = partyEffect($e);
        $e["cash_effect"] = cashEffect($e);
        $e["card_effect"] = cardEffect($e);
    }
    unset($e);
    return [
        "events" => $rows,
        "total" => $total,
        "limit" => $limit,
        "offset" => $offset,
        "has_more" => $offset + $limit < $total,
    ];
}
