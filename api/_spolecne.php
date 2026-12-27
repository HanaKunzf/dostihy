<?php
/* Prostředník ke Golemiu: klíč zůstává na serveru, odpovědi se krátce ukládají, takže víc hráčů nezatíží limit klíče. */
declare(strict_types=1);
ini_set('display_errors', '0');
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) { http_response_code(404); exit; }

function posli(string $json, int $kod = 200, string $cache = 'no-store'): never {
    http_response_code($kod);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: ' . $cache);
    header('X-Content-Type-Options: nosniff');
    echo $json;
    exit;
}
function chyba(string $c, int $kod): never { posli(json_encode(['chyba' => $c]), $kod); }

function klic(): string {
    /* nejdřív soubor o složku výš než web, potom api/klic.php */
    foreach ([dirname(__DIR__, 2) . '/dostihy-klic.php', __DIR__ . '/klic.php'] as $f) {
        if (@is_file($f)) { $k = include $f; if (is_string($k) && strlen(trim($k)) > 20) return trim($k); }
    }
    return '';
}
function golemio(string $cesta, string $klic, int $limit): array {
    if (!function_exists('curl_init')) return [0, ''];
    $c = curl_init((getenv('GOLEMIO_BASE') ?: 'https://api.golemio.cz') . $cesta);
    curl_setopt_array($c, [CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => $limit,
        CURLOPT_ENCODING => '', CURLOPT_HTTPHEADER => ['X-Access-Token: ' . $klic, 'Accept: application/json']]);
    $t = curl_exec($c);
    $k = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
    return [$k, is_string($t) ? $t : ''];
}
function sklad(string $jmeno): string {
    $d = sys_get_temp_dir() . '/dostihy-' . substr(md5(__DIR__), 0, 10);
    if (!is_dir($d)) @mkdir($d, 0700, true);
    return $d . '/' . $jmeno . '.json';
}
/* Jeden dotaz obslouží všechny: kdo přijde během stahování, počká nebo dostane nejvýš minutu starou odpověď. */
function zive(string $jmeno, int $sekund, string $cesta, int $limit, callable $uprav): never {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') chyba('metoda', 405);
    if (($_SERVER['QUERY_STRING'] ?? '') !== '') chyba('bez_parametru', 400);
    $klic = klic();
    if ($klic === '') chyba('chybi_klic', 503);
    $f = sklad($jmeno);
    $cti = static function (int $max) use ($f): ?string { clearstatcache(true, $f); return @is_file($f) && time() - (int) @filemtime($f) < $max ? (@file_get_contents($f) ?: null) : null; };
    if ($t = $cti($sekund)) posli($t);
    $z = @fopen($f . '.lock', 'c');
    if ($z && !flock($z, LOCK_EX | LOCK_NB)) {
        if ($t = $cti(60)) posli($t);
        flock($z, LOCK_EX);
        if ($t = $cti($sekund)) posli($t);
    }
    /* po chybě pět vteřin neopakovat, ať se limit nevyčerpá */
    $e = $f . '.chyba'; clearstatcache(true, $e);
    if (@is_file($e) && time() - (int) @filemtime($e) < 5) { [$c, $k] = explode(' ', (string) file_get_contents($e)) + ['golemio', '502']; chyba($c, (int) $k); }
    [$k, $t] = golemio($cesta, $klic, $limit);
    $spatne = static function (string $c, int $kod) use ($e): never { @file_put_contents($e, "$c $kod"); chyba($c, $kod); };
    if ($k === 401 || $k === 403) $spatne('spatny_klic', 502);
    if ($k === 429) $spatne('limit', 503);
    $d = $k === 200 ? json_decode($t, true) : null;
    if (!is_array($d) || !is_array($d['features'] ?? null)) $spatne('golemio', 502);
    unset($t);
    $o = json_encode($uprav($d['features']), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($o === false) $spatne('golemio', 502);
    if (@file_put_contents($f . '.nove', $o) !== false) @rename($f . '.nove', $f);
    @unlink($e);
    posli($o);
}
