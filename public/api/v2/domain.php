<?php
if (!isset($action)) {
    http_response_code(404);
    exit();
}
// Financial effects have one server-side source of truth. The UI only formats these values.
function grossPartyEffect(array $e): int
{
    if (empty($e["party_id"]) || !empty($e["scheduled"])) {
        return 0;
    }
    $plan = planInfo($e);
    if (($plan["role"] ?? "") === "party" && $e["event_date"] > date("Y-m-d")) {
        return 0;
    }
    $n = (int) $e["amount_cents"];
    return match ($e["kind"]) {
        "Alacak", "Ödeme" => $n,
        "Borç", "Tahsilat" => -$n,
        "Açılış" => $e["direction"] === "Borç" ? -$n : $n,
        default => 0,
    };
}
function settlementSign(array $e): int
{
    return in_array($e["kind"], ["Alacak", "Borç"])
        ? ($e["kind"] === "Alacak"
            ? 1
            : -1)
        : 0;
}
function partyEffect(array $e): int
{
    $gross = grossPartyEffect($e);
    return $gross
        ? $gross - ($gross > 0 ? 1 : -1) * (int) ($e["settled_cents"] ?? 0)
        : 0;
}
function cashEffect(array $e): int
{
    if (!empty($e["scheduled"])) {
        return 0;
    }
    $n = (int) $e["amount_cents"];
    if (!empty($e["settled_cents"]) && !empty($e["account_id"])) {
        return settlementSign($e) * (int) $e["settled_cents"];
    }
    if ($e["kind"] === "Nakit avans") {
        return $n;
    }
    if (!empty($e["card_id"]) && in_array($e["kind"], ["Tahsilat", "Ödeme"])) {
        return 0;
    }
    return match ($e["kind"]) {
        "Tahsilat" => $n,
        "Ödeme", "Kart ödemesi" => -$n,
        default => 0,
    };
}
function cardEffect(array $e): int
{
    if (!empty($e["scheduled"])) {
        return 0;
    }
    $n = (int) $e["amount_cents"];
    if (!empty($e["settled_cents"]) && !empty($e["card_id"])) {
        return -settlementSign($e) * (int) $e["settled_cents"];
    }
    if (!empty($e["card_id"]) && in_array($e["kind"], ["Tahsilat", "Ödeme"])) {
        return $e["kind"] === "Ödeme" ? $n : -$n;
    }
    return match ($e["kind"]) {
        "Kart harcaması", "Nakit avans", "Kart aktarımı" => $n,
        "Kart iadesi", "Kart ödemesi" => -$n,
        default => 0,
    };
}
