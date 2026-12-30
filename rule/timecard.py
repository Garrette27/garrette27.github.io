"""The time card rule in Python. The rule is written in plain words in examples.txt.

Run it: python3 timecard.py < examples.txt
It prints the text back with every "=" line worked out again.
"""
import sys
from datetime import datetime, timedelta

SAME_PRESS = timedelta(minutes=5)
LONGEST_SHIFT = timedelta(hours=16)
LONGEST_BREAK = timedelta(hours=6)


def time_card(punches):
    """Turn (kind, time) punches, in any order and with repeats, into {work day: result}."""
    card = {}

    def day(date):
        return card.setdefault(date, {"worked": timedelta(), "no time-in": False, "no time-out": False})

    started = None  # (time, work day) of a time-in still waiting for its time-out
    ended = None  # (time, work day) of the time-out just before this punch

    for kind, at in as_they_happened(punches):
        if kind == "out" and started and at - started[0] <= LONGEST_SHIFT:
            day(started[1])["worked"] += at - started[0]
            started, ended = None, (at, started[1])
            continue
        if started:
            day(started[1])["no time-out"] = True
        if kind == "out":
            day(at.date())["no time-in"] = True
            started = None
        else:
            same_day = ended and at - ended[0] <= LONGEST_BREAK
            started = (at, ended[1] if same_day else at.date())
        ended = None
    if started:
        day(started[1])["no time-out"] = True

    return dict(sorted(card.items()))


def as_they_happened(punches):
    """Sorted by the time on the punch, repeated presses dropped. In a tie the time-out comes first."""
    before = None
    for kind, at in sorted(punches, key=lambda punch: (punch[1], punch[0] == "in")):
        if not (before and before[0] == kind and at - before[1] <= SAME_PRESS):
            yield kind, at
        before = (kind, at)


def describe(date, result):
    minutes = result["worked"] // timedelta(minutes=1)
    missing = "".join(f", {name}" for name in ("no time-in", "no time-out") if result[name])
    return f"= {date} {minutes // 60}h{minutes % 60:02}{missing}"


for number, block in enumerate(sys.stdin.read().rstrip("\n").split("\n\n")):
    lines = block.split("\n")
    punches = []
    for line in lines:
        if line.startswith(("in ", "out ")):
            kind, moment = line.split(maxsplit=1)
            punches.append((kind, datetime.strptime(moment, "%Y-%m-%d %H:%M")))
    answers = [describe(date, result) for date, result in time_card(punches).items()]
    print(("\n" if number else "") + "\n".join([line for line in lines if not line.startswith("=")] + answers))
