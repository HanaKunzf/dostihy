<?php
/* Název zastávky podle ID, týden v mezipaměti. Nejvýš 40 dotazů do Golemia za minutu dohromady. */
require __DIR__ . '/_spolecne.php';
$id = $_GET['id'] ?? '';
if (!is_string($id) || !preg_match('/^[A-Za-z0-9_-]{2,40}$/D', $id)) posli('{}', 400);
$f = sklad('z-' . $id);
if (@is_file($f) && time() - (int) @filemtime($f) < 604800 && ($t = @file_get_contents($f))) posli($t, 200, 'public, max-age=86400');
$klic = klic();
if ($klic === '') posli('{}', 503);
$m = sklad('minuta'); $z = @fopen($m, 'c+');
if ($z && flock($z, LOCK_EX)) {
    [$kdy, $kolik] = array_map('intval', explode(' ', (string) stream_get_contents($z)) + [0, 0]);
    $ted = intdiv(time(), 60); if ($kdy !== $ted) $kolik = 0;
    if ($kolik >= 40) posli('{}', 503);
    ftruncate($z, 0); rewind($z); fwrite($z, $ted . ' ' . ($kolik + 1)); fflush($z); flock($z, LOCK_UN);
}
[$k, $t] = golemio('/v2/gtfs/stops/' . $id, $klic, 8);
$p = $k === 200 ? (json_decode($t, true)['properties'] ?? null) : null;
if (!is_array($p)) posli('{}', $k === 404 ? 404 : 502);
$o = json_encode((object) array_filter(['n' => $p['stop_name'] ?? null, 'p' => $p['platform_code'] ?? null, 'z' => $p['zone_id'] ?? null], static fn($q) => $q !== null), JSON_UNESCAPED_UNICODE);
@file_put_contents($f, $o);
posli($o, 200, 'public, max-age=86400');
