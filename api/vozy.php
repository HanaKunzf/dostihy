<?php
/* Všechny vozy PID pro bonusovou mapu, včetně neveřejných a čekajících. */
require __DIR__ . '/_spolecne.php';
zive('vozy', 15, '/v2/vehiclepositions?limit=10000&includeNotTracking=true&includeNotPublic=true', 15, static function (array $f): array {
    $s = static function ($t): ?int { if (!is_string($t) || $t === '') return null; try { return (int) round((float) (new DateTimeImmutable($t))->format('U.v')); } catch (Throwable) { return null; } };
    $z = static fn($q): ?array => empty($q['id']) ? null : [$q['id'], $s($q['arrival_time'] ?? null), $s($q['departure_time'] ?? null), $q['sequence'] ?? null];
    $n = static fn($x): bool => is_int($x) || is_float($x);
    $v = [];
    foreach ($f as $x) {
        $c = $x['geometry']['coordinates'] ?? null;
        if (!$n($c[0] ?? null) || !$n($c[1] ?? null)) continue;
        $p = $x['properties']['last_position'] ?? []; $t = $x['properties']['trip'] ?? []; $g = $t['gtfs'] ?? []; $d = $p['delay'] ?? [];
        $v[] = array_filter([
            'c' => $c, 'id' => $g['trip_id'] ?? null, 'l' => $g['route_short_name'] ?? null, 'rt' => $g['route_type'] ?? null, 'h' => $g['trip_headsign'] ?? null, 'sn' => $g['trip_short_name'] ?? null,
            'b' => $p['bearing'] ?? null, 'sp' => $p['speed'] ?? null, 'st' => $p['state_position'] ?? null, 'ts' => $s($p['origin_timestamp'] ?? null), 'dl' => $d['actual'] ?? null, 'da' => $d['last_stop_arrival'] ?? null, 'dd' => $d['last_stop_departure'] ?? null,
            'ls' => $z($p['last_stop'] ?? null), 'ns' => $z($p['next_stop'] ?? null), 'km' => $p['shape_dist_traveled'] ?? null, 'x' => $p['is_canceled'] ?? null, 'op' => $t['agency_name']['real'] ?? null, 'os' => $t['agency_name']['scheduled'] ?? null,
            'rg' => $t['vehicle_registration_number'] ?? null, 'vt' => $t['vehicle_type']['description_cs'] ?? null, 'ac' => $t['air_conditioned'] ?? null, 'usb' => $t['usb_chargers'] ?? null, 'wc' => $t['wheelchair_accessible'] ?? null,
            'sq' => $t['sequence_id'] ?? null, 'or' => $t['origin_route_name'] ?? null, 's0' => $s($t['start_timestamp'] ?? null), 'cl' => $t['cis']['line_id'] ?? null, 'cn' => $t['cis']['trip_number'] ?? null,
        ], static fn($q): bool => $q !== null);
    }
    return ['v' => $v];
});
