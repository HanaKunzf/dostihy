<?php
/* Šest závodních linek pro živý závod. */
require __DIR__ . '/_spolecne.php';
zive('polohy', 8, '/v2/vehiclepositions?limit=10000', 12, static function (array $f): array {
    $v = [];
    foreach ($f as $x) {
        $t = $x['properties']['trip'] ?? []; $g = $t['gtfs'] ?? []; $p = $x['properties']['last_position'] ?? []; $c = $x['geometry']['coordinates'][0] ?? null;
        if (($g['route_type'] ?? null) !== 0 || !in_array($g['route_short_name'] ?? '', ['9', '11', '12', '17', '18', '22'], true) || !(is_float($c) || is_int($c))) continue;
        $l = [];
        foreach (['bearing', 'delay', 'is_canceled', 'last_stop', 'next_stop', 'origin_timestamp', 'shape_dist_traveled', 'speed', 'state_position', 'tracking'] as $k) if (array_key_exists($k, $p)) $l[$k] = $p[$k];
        $tr = ['gtfs' => $g];
        foreach (['vehicle_registration_number', 'air_conditioned'] as $k) if (array_key_exists($k, $t)) $tr[$k] = $t[$k];
        $v[] = ['type' => 'Feature', 'geometry' => $x['geometry'], 'properties' => ['last_position' => $l, 'trip' => $tr]];
    }
    return ['type' => 'FeatureCollection', 'features' => $v];
});
