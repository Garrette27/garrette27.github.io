<?php
// The time card rule in PHP. The rule is written in plain words in examples.txt.
// Run it: php timecard.php < examples.txt
// It prints the text back with every "=" line worked out again.

declare(strict_types=1);
date_default_timezone_set('UTC');

const SAME_PRESS = 5;
const LONGEST_SHIFT = 16 * 60;
const LONGEST_BREAK = 6 * 60;

final class WorkDay
{
    public int $minutes = 0;
    public bool $noTimeIn = false;
    public bool $noTimeOut = false;
}

/**
 * Turns raw punches, in any order and with repeats, into one WorkDay per date, oldest first.
 *
 * @param list<array{kind: string, at: int}> $punches `at` counts minutes
 * @return array<string, WorkDay>
 */
function timeCard(array $punches): array
{
    $card = [];
    $day = function (string $date) use (&$card): WorkDay {
        return $card[$date] ??= new WorkDay();
    };

    $started = null; // a time-in still waiting for its time-out
    $ended = null;   // the time-out just before this punch

    foreach (asTheyHappened($punches) as ['kind' => $kind, 'at' => $at]) {
        $today = gmdate('Y-m-d', $at * 60);

        if ($kind === 'out' && $started && $at - $started['at'] <= LONGEST_SHIFT) {
            $day($started['workDay'])->minutes += $at - $started['at'];
            $ended = ['at' => $at, 'workDay' => $started['workDay']];
            $started = null;
            continue;
        }

        if ($started) {
            $day($started['workDay'])->noTimeOut = true;
        }
        if ($kind === 'out') {
            $day($today)->noTimeIn = true;
        }
        $sameDay = $ended && $at - $ended['at'] <= LONGEST_BREAK;
        $started = $kind === 'in' ? ['at' => $at, 'workDay' => $sameDay ? $ended['workDay'] : $today] : null;
        $ended = null;
    }
    if ($started) {
        $day($started['workDay'])->noTimeOut = true;
    }

    ksort($card);
    return $card;
}

/** Sorted by the time on the punch, repeated presses dropped. In a tie the time-out comes first. */
function asTheyHappened(array $punches): array
{
    usort($punches, fn ($a, $b) => [$a['at'], $a['kind'] === 'in'] <=> [$b['at'], $b['kind'] === 'in']);
    $kept = [];
    foreach ($punches as $i => $punch) {
        $before = $punches[$i - 1] ?? null;
        if (!$before || $before['kind'] !== $punch['kind'] || $punch['at'] - $before['at'] > SAME_PRESS) {
            $kept[] = $punch;
        }
    }
    return $kept;
}

function describe(string $date, WorkDay $day): string
{
    return sprintf('= %s %dh%02d', $date, intdiv($day->minutes, 60), $day->minutes % 60)
        . ($day->noTimeIn ? ', no time-in' : '') . ($day->noTimeOut ? ', no time-out' : '');
}

$blocks = array_map(function (string $block): string {
    $lines = explode("\n", $block);
    $punches = [];
    foreach ($lines as $line) {
        if (preg_match('/^(in|out) +(.+)$/', $line, $match)) {
            $punches[] = ['kind' => $match[1], 'at' => intdiv(strtotime($match[2]), 60)];
        }
    }
    $card = timeCard($punches);
    $answers = array_map(describe(...), array_keys($card), $card);
    return implode("\n", [...array_filter($lines, fn ($line) => !str_starts_with($line, '=')), ...$answers]);
}, explode("\n\n", rtrim(stream_get_contents(STDIN), "\n")));

echo implode("\n\n", $blocks), "\n";
