<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

$sourceUrl = "https://megafilmeshd1.com/";
$ch = curl_init($sourceUrl);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_TIMEOUT => 12,
    CURLOPT_USERAGENT => "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
]);
$html = curl_exec($ch);
curl_close($ch);

if (!$html) {
    echo json_encode(["status" => "fallback", "items" => []]);
    exit;
}

libxml_use_internal_errors(true);
$dom = new DOMDocument();
$dom->loadHTML('<?xml encoding="utf-8" ?>' . $html);
$xpath = new DOMXPath($dom);

$items = [];
$seen = [];
foreach ($xpath->query("//a[@href]//img") as $idx => $img) {
    $a = $img->parentNode;
    while ($a && $a->nodeName !== "a") {
        $a = $a->parentNode;
    }
    if (!$a) continue;

    $title = trim($a->getAttribute("title") ?: $img->getAttribute("alt"));
    $poster = $img->getAttribute("data-src") ?: $img->getAttribute("src");
    $href = $a->getAttribute("href");

    if (strlen($title) < 3 || strpos($poster, "http") !== 0 || isset($seen[strtolower($title)])) {
        continue;
    }
    $seen[strtolower($title)] = true;

    $items[] = [
        "id" => "php-" . $idx,
        "title" => $title,
        "year" => 2026,
        "type" => preg_match("/serie|temporada/i", $href . " " . $title) ? "serie" : "filme",
        "genre" => "Lançamentos",
        "platform" => "MegaFilmesHD",
        "rating" => "8.7",
        "quality" => "1080p HD",
        "duration" => "HD",
        "poster" => $poster,
        "backdrop" => $poster,
        "trailerId" => "Way9Dexny3w",
        "sourceUrl" => $href,
        "synopsis" => "Sincronizado automaticamente de megafilmeshd1.com."
    ];
    if (count($items) >= 36) break;
}

echo json_encode(["status" => "ok", "items" => $items], JSON_UNESCAPED_UNICODE);
