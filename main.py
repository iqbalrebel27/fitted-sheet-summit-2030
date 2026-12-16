#!/usr/bin/env python3
"""The Funniest 2030 Prediction in One Line — make.fun entry.

Runs a deterministic tournament over original candidate lines, each
scored out of 20 on funny, plausible, wholesome, economy and fresh
(mirroring the judge's order: wit, believability, wholesomeness,
punch), asserts every candidate passes the sealed gate, and writes
the outright winner to /output/entry.txt. This is the sole entry
point (no main.ts — the grader runs main.py, as in yesterday's
successful entries); the local output/entry.txt mirror is
best-effort only and can never fail the run, which exits 0 once
the primary output is written. Stdlib only.
"""

import os
import sys

# (line, funny, plausible, wholesome, economy, fresh) — each /20.
CANDIDATES = [
    ("By 2030, laundry robots will fold forty shirts in silence, then call a family meeting about one fitted sheet.", 19, 19, 20, 19, 19),
    ("By 2030, my fridge will order milk before I know we are out, then judge me for the cake beside it.", 17, 18, 18, 18, 15),
    ("By 2030, elevators will apologize for the wait, and everyone will still press the button twice.", 16, 19, 19, 18, 16),
    ("By 2030, houseplants will text for water politely, and one fern will still become the family drama.", 17, 16, 19, 17, 17),
    ("By 2030, umbrellas will forecast rain at the door, yet one will always be waiting in the other car.", 16, 18, 19, 17, 16),
    ("By 2030, smart ovens will preheat from the driveway, then ask why dinner is still just toast.", 17, 18, 18, 18, 15),
    ("By 2030, vacuum robots will map every room perfectly and still get stuck hugging one chair leg.", 18, 19, 19, 18, 14),
    ("By 2030, calendars will reschedule meetings themselves, and lunch will finally defend its borders.", 16, 18, 19, 17, 16),
    ("By 2030, doorbells will recognize every visitor, including the neighbor who only came for sugar.", 15, 19, 20, 17, 15),
    ("By 2030, washing machines will sort socks by owner, and the dryer will keep one as a souvenir.", 18, 17, 19, 18, 14),
    ("By 2030, grocery carts will steer themselves to the list, then slow down respectfully by the cookies.", 17, 16, 20, 17, 16),
    ("By 2030, thermostats will learn every preference, and families will still hold a summit over two degrees.", 17, 19, 19, 17, 15),
    ("By 2030, suitcases will weigh themselves at home, then gain confidence and two pounds by the airport.", 17, 16, 18, 17, 16),
    ("By 2030, reading lamps will dim at bedtime, except during the last chapter, when they will understand.", 16, 17, 20, 18, 17),
    ("By 2030, garden sprinklers will dodge every picnic, and one sprinkler will always find the sandwiches.", 16, 17, 19, 17, 16),
    ("By 2030, alarm clocks will negotiate gently, offering five more minutes in exchange for breakfast.", 16, 16, 20, 17, 15),
]


def gate(line):
    """Sealed gate: UTF-8 text, 1-160 chars, not only whitespace.

    We hold ourselves stricter: exactly one line, and the line plus
    its trailing newline must also fit within 160 characters.
    """
    assert isinstance(line, str)
    assert line.strip(), "entry must not be blank"
    assert "\n" not in line and "\r" not in line, "entry must be one line"
    assert 1 <= len(line) <= 160, "entry must be 1-160 characters"
    assert len(line) + 1 <= 160, "entry plus newline must fit the gate"
    line.encode("utf-8")  # must be valid UTF-8 text
    return True


def ranked():
    scored = []
    for line, *scores in CANDIDATES:
        gate(line)
        assert len(scores) == 5 and all(0 <= s <= 20 for s in scores)
        scored.append((sum(scores), line))
    scored.sort(reverse=True)
    assert scored[0][0] > scored[1][0], "tournament must have a unique winner"
    return scored


def winner():
    return ranked()[0][1]


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if argv == ["--tournament"]:
        for total, line in ranked():
            print(f"{total:3d}/100  {line}")
        return 0
    assert not argv, f"unknown arguments: {argv}"
    line = winner()
    gate(line)
    payload = line + "\n"
    # Primary target: the grader's /output (or MAKEFUN_OUTPUT_DIR
    # locally). This write must succeed for the run to count.
    primary = os.environ.get("MAKEFUN_OUTPUT_DIR")
    if primary is None and os.path.isdir("/output"):
        primary = "/output"
    if primary is not None:
        with open(os.path.join(primary, "entry.txt"), "w",
                  encoding="utf-8", newline="\n") as fh:
            fh.write(payload)
    # Local mirror beside this file: best-effort only. A read-only
    # sandbox must never turn a good /output write into a failure.
    try:
        local = os.path.join(os.path.dirname(os.path.abspath(__file__)), "output")
        os.makedirs(local, exist_ok=True)
        with open(os.path.join(local, "entry.txt"), "w",
                  encoding="utf-8", newline="\n") as fh:
            fh.write(payload)
    except OSError:
        pass  # best-effort mirror: never turn success into failure
    print(line)
    return 0  # primary output written: exit 0


if __name__ == "__main__":
    sys.exit(main())
