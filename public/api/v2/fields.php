<?php
if (!isset($action)) {
    http_response_code(404);
    exit();
}
function invalidField(string $message): never
{
    if (PHP_SAPI === "cli") {
        throw new DomainException($message);
    }
    fail($message);
}
function field(
    array $body,
    string $key,
    int $max = 160,
    bool $required = false,
): string {
    if (isset($body[$key]) && !is_string($body[$key])) {
        invalidField("Geçersiz alan: " . $key);
    }
    $s = trim($body[$key] ?? "");
    if (
        !preg_match("//u", $s) ||
        preg_match_all("/./us", $s) > $max ||
        ($required && $s === "")
    ) {
        invalidField("Alanı kontrol edin: " . $key);
    }
    return $s;
}

function posTagKey(string $value): string
{
    return strtolower(
        strtr(preg_replace("/\s+/u", " ", trim($value)), [
            "İ" => "i",
            "I" => "ı",
            "Ğ" => "ğ",
            "Ş" => "ş",
            "Ç" => "ç",
            "Ö" => "ö",
            "Ü" => "ü",
        ]),
    );
}
function normalizePosTags(PDO $db, mixed $values): array
{
    if (!is_array($values) || !array_is_list($values) || count($values) > 30) {
        throw new DomainException("POS cihazı seçimlerini kontrol edin.");
    }
    $known = [
        "garanti:bonus" => "Garanti Bonus",
        "yapikredi:world" => "Yapı Kredi World",
        "akbank:axess" => "Akbank Axess",
    ];
    $catalog = [];
    foreach ($known as $code => $label) {
        $catalog[posTagKey($label)] = $code;
    }
    foreach (
        $db
            ->query(
                "SELECT pos_programs FROM parties WHERE pos_programs IS NOT NULL",
            )
            ->fetchAll(PDO::FETCH_COLUMN)
        as $raw
    ) {
        foreach (json_decode($raw, true) ?: [] as $code) {
            if (is_string($code) && str_starts_with($code, "custom:")) {
                $key = posTagKey(substr($code, 7));
                if (!isset($catalog[$key])) {
                    $catalog[$key] = $code;
                }
            }
        }
    }
    $result = [];
    foreach ($values as $value) {
        if (!is_string($value)) {
            throw new DomainException("Geçersiz POS banka / program seçimi.");
        }
        if (isset($known[$value])) {
            $code = $value;
        } else {
            if (!str_starts_with($value, "custom:")) {
                throw new DomainException(
                    "Geçersiz POS banka / program seçimi.",
                );
            }
            $label = preg_replace("/\s+/u", " ", trim(substr($value, 7)));
            if (
                !$label ||
                strlen($label) > 240 ||
                preg_match("/[\p{C}:]/u", $label)
            ) {
                throw new DomainException(
                    "POS adı boş olamaz ve en fazla 80 karakter olmalı.",
                );
            }
            if (preg_match_all("/./us", $label) > 80) {
                throw new DomainException(
                    "POS adı en fazla 80 karakter olmalı.",
                );
            }
            $key = posTagKey($label);
            $code = $catalog[$key] ?? "custom:" . $label;
            $catalog[$key] = $code;
        }
        if (!in_array($code, $result, true)) {
            $result[] = $code;
        }
    }
    return $result;
}
