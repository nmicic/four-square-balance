"""Build the viewer's non-quartic records from the public tables and replays."""
import argparse
import csv
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SQUARE = HERE.parents[2] / "data"
CHECKS = HERE / "checks"


def rows(path):
    with path.open() as f:
        yield from csv.DictReader(line for line in f if not line.startswith("#"))


def squares():
    seen = []
    for line in (SQUARE / "record_decompositions_verified.txt").read_text().splitlines():
        if line.startswith("#"):
            continue
        _, n, x, y, z, w, gap, _ = line.split()
        n, h = int(n), int(gap[2:])
        roots = list(map(int,(w,z,y,x)))
        m = roots[-1] - h
        assert sum(r*r for r in roots) == n and 4*(m-1)**2 < n <= 4*m*m
        seen.append([h,roots])
    assert len(seen)==37
    points = []
    for r in rows(SQUARE / "gap_table_1_20000.csv"):
        n = int(r['n'])
        if n>512:
            break
        roots = [int(r[k]) for k in "wzyx"]
        assert sum(x*x for x in roots)==n==len(points)+1
        points.append(roots)
    assert len(points)==512
    return seen, points


def pure_prefix(p, limit, h, d, m):
    """Check the root cutoff and the first input attaining its final height."""
    if not (0 < m < d <= limit < 2**53 and d-m == h
            and 4*(m-1)**p < (d-1)**p < d**p <= 4*m**p
            and 4*(limit-h-1)**p < limit**p <= 4*(limit-h)**p):
        raise ValueError(f"invalid endpoint for p={p}, h={h}, d={d}")
    return {"limit":h, "rootLimit":limit, "offsets":{}}


def extended_prefix(p, bound):
    """Recover the last height and its first eligible root by integer searches."""
    lo, hi = 0, bound
    target = bound**p
    while lo < hi:
        mid = (lo + hi) // 2
        if 4*mid**p >= target:
            hi = mid
        else:
            lo = mid + 1
    h = bound - lo
    lo, hi = h, bound
    while lo < hi:
        mid = (lo + hi) // 2
        if 4*(mid-h)**p >= mid**p:
            hi = mid
        else:
            lo = mid + 1
    return pure_prefix(p, bound, h, lo, lo-h)


def lattice_prefixes():
    # Keep the original 10M scan as a regression check on the lattice method.
    replay = json.loads((HERE/"checks/replay.json").read_text())
    assert not replay["survivors"] and int(replay["lastLocation"]) == replay["lastRoot"]**12
    baseline = pure_prefix(12, replay["D"], replay["height"], replay["lastRoot"], replay["lastCap"])
    baseline_seen = False
    best = {}
    with (HERE/"checks/lattice-replay.jsonl").open() as f:
        for line in f:
            row = json.loads(line)
            p, q, bound, limit, h, d, m = (int(row[k]) for k in
                ("p", "q", "D", "limit", "height", "lastRoot", "lastCap"))
            prefix = pure_prefix(p, limit, h, d, m)
            if not (p in (12,16,18) and q == p+1 and limit <= bound < 2**53
                    and 0 <= row["survive"] <= row["primitive"] <= row["pairs"]):
                raise ValueError(f"invalid lattice run for p={p}, D={bound}")
            if row["survive"]:
                # The replay only records the first pair, so the extension
                # requires that it be the sole survivor. The other three roots
                # are multiples of q. After division their powers must sum to
                # T and be 0 or 1 modulo the prime q = p+1.
                a, x = (int(row["firstSurvivor"][k]) for k in ("d", "x"))
                if not (row["survive"] == 1 and 0 < x < a == limit+1 <= bound and a % q):
                    raise ValueError(f"incomplete survivor data for p={p}, D={bound}")
                T, remainder = divmod(a**p - x**p, q**p)
                if remainder or T % q <= 3:
                    raise ValueError(f"cannot extend p={p} through D={bound}")
                prefix = extended_prefix(p, bound)
            elif limit != bound or "firstSurvivor" in row:
                raise ValueError(f"inconsistent replay limit for p={p}, D={bound}")
            if p == 12 and bound == replay["D"]:
                assert prefix == baseline and row["primitive"] == len(replay["candidates"])
                baseline_seen = True
            # Keep the original replay row alongside the extended cutoff.
            if p not in best or bound > best[p]["rootLimit"]:
                best[p] = dict(prefix, lattice=row)
    if not baseline_seen or set(best) != {12,16,18}:
        raise ValueError("incomplete lattice replay")
    for p, prefix in sorted(best.items()):
        if not prefix["lattice"]["survive"]:
            raise ValueError(f"missing extension run for p={p}")
        yield p, prefix


def new_prefixes():
    # There are no offsets in these runs.
    endpoints = []
    for line in (HERE/"checks/ninth_to_eleventh.txt").read_text().splitlines():
        row = dict(item.split("=") for item in line.split())
        endpoints.append(tuple(int(row[k]) for k in ("p","root_limit","last_height","last_root","cap","delays")))
    assert [row[0] for row in endpoints] == [9,10,11]
    for p, limit, h, d, m, delays_count in endpoints:
        assert delays_count == 0
        yield p, pure_prefix(p, limit, h, d, m)
    yield from lattice_prefixes()


def fifth():
    # The original scan verified +1 at all blocked first roots through 16,000.
    # Beyond that point only extend the prefix while offsets were replayed.
    verified = {}
    for line in (CHECKS / "fifth-offset-run.jsonl").read_text().splitlines():
        row = json.loads(line)
        if row["kind"] == "verified-offset":
            d = row["d"]
            if row["solution"] is not None or row["u"] != 1 or int(row["T"]) != d**5 + 1:
                raise ValueError(f"Bad fifth-power replay at {d}")
            verified[d] = row["height"]
    offsets = {}
    cap = 1
    height = 0
    for d in range(1, 85359):
        if 4 * cap**5 < d**5:
            cap += 1
        h = d - cap
        if h == height:
            continue
        if d % 144 == 0:
            if d > 16000 and verified.pop(d, None) != h:
                break
            if d**5 + 1 > 4 * cap**5:
                raise ValueError(f"Offset changes the lower bound at {d}")
            offsets[h] = 1
        height = h
    if verified or height != 5264 or len(offsets) != 35:
        raise ValueError("Unexpected fifth-power prefix")
    return dict(limit=height, offsets=offsets)


def build():
    records, points = squares()
    eighth = json.loads((CHECKS / "eighth-run.json").read_text())
    if eighth["accepted"] or eighth["D"] != 60000 or eighth["num"] != 9546:
        raise ValueError("Unexpected eighth-power replay")
    data = {"square": records, "points": points, 5: fifth()}
    for p, limit in [(6, 16000), (7, 16000), (8, eighth["D"])]:
        data[p] = extended_prefix(p, limit)
    data.update(new_prefixes())
    return "window.RECORDS=" + json.dumps(data, separators=(",", ":")) + ";\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = HERE / "records.js"
    text = build()
    if args.check:
        if output.read_text() != text:
            raise SystemExit("Stale records.js")
    else:
        output.write_text(text)
    print("Non-quartic records match the saved checks.")
