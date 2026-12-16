"""Verify balance-gap records for four like powers using exact integers.

For each fixed integer p >= 4, does every strict record after the first
have height one more than its predecessor?
The first cubic records are included for comparison. See cubic-counterexample/
for the finite check that the analogous claim for cubes fails.
Nenad Micic defines the family and bounds the earliest location of a height:
https://github.com/nmicic/four-square-balance/blob/e6e02d93271e7f61e58d3a13b623652189a8888a/extra-observations/EXTRA_OBSERVATIONS.md

Only positive n representable by four nonnegative p-th powers are compared.
The gap g(n) is the smallest possible largest root minus L(n), the least
integer m >= 0 satisfying 4*m**p >= n. For a fixed minimum largest root d,
the gap is largest at the least n with that d, since L is nondecreasing. All
strict records are thus among the first new sums at each root bound d.

For any representation with least possible largest root d, n >= d**p.
Hence g(n) <= B(d) = d - L(d**p).
B(d) = d - ceil(d / 4**(1/p)) increases by zero or one at each step.
If d is the first root for which B(d) = h, every n < d**p has gap < h.
It suffices to check small-root representations at d**p to decide whether
that first possible location attains height h.
"""

import csv
from pathlib import Path


def lower_bound(n, p):
    lo, hi = 0, 1
    while 4 * hi**p < n:
        hi *= 2
    while lo < hi:
        m = (lo + hi) // 2
        if 4 * m**p >= n:
            hi = m
        else:
            lo = m + 1
    return lo


def pure_bound(d, p):
    return d - lower_bound(d**p, p)


def records_through(p, limit):
    """Find every strict record up to limit, using the first new sum at each d."""
    mask = (1 << (limit + 1)) - 1
    # Bit n in reachable[k] means n is a sum of k powers with roots at most d.
    # With d = 0, each of the five sets contains just the zero sum.
    reachable = [1] * 5
    candidates = []
    d = 1
    while d**p <= limit:
        power = d**p
        before = reachable[4]
        # Updating in increasing order permits several occurrences of the new root.
        for k in range(1, 5):
            reachable[k] |= (reachable[k - 1] << power) & mask
        new_sums = reachable[4] ^ before
        if new_sums:
            first = (new_sums & -new_sums).bit_length() - 1
            candidates.append((first, d - lower_bound(first, p)))
        d += 1

    records = []
    for n, h in sorted(candidates):
        if not records or h > records[-1][1]:
            records.append((n, h))
    return records


def has_smaller_representation(n, p, d):
    """Does n have a representation with every root strictly below d?"""
    powers = [k**p for k in range(d)]
    pairs = set()
    for i, x in enumerate(powers):
        for j in range(i + 1):
            s = x + powers[j]
            if s > n:
                break
            pairs.add(s)
    return any(n - s in pairs for s in pairs if 2 * s <= n)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_prefix(p, last_height):
    d = 1
    locations = [1]
    for h in range(1, last_height + 1):
        while pure_bound(d, p) < h:
            d += 1
        require(pure_bound(d - 1, p) < h == pure_bound(d, p),
                f"Invalid threshold for p={p}, h={h}")
        n = d**p
        require(not has_smaller_representation(n, p, d),
                f"The first possible location fails for p={p}, h={h}, n={n}")
        locations.append(n)
    return locations


def check_record_after_power(p, d, smaller_roots):
    n = d**p
    h = pure_bound(d, p)
    require(pure_bound(d - 1, p) == h - 1, "The preceding bound must be h - 1")
    require(len(smaller_roots) == 4 and all(0 <= k < d for k in smaller_roots)
            and sum(k**p for k in smaller_roots) == n,
            "The supplied roots must exclude height h at the pure power")
    require(lower_bound(n + 1, p) == d - h, "The ceiling changed at n + 1")
    # n + 1 has roots (0, 0, 1, d). This search certifies their optimality.
    require(not has_smaller_representation(n + 1, p, d),
            "A smaller largest root is possible at n + 1")
    # The previous running maximum is attained no later than (d-1)**p.
    require(not has_smaller_representation((d - 1)**p, p, d - 1),
            "The pure power used to certify the preceding height is not optimal")
    return n + 1, h


def check_cubes():
    limit = 36_000_000
    cubes = records_through(3, limit)
    require([h for _, h in cubes] == list(range(123)), "Unexpected cubic record heights")
    require(cubes[62] == (4_741_656, 62), "Unexpected location of height 62")
    require(pure_bound(326, 3) == 120 and pure_bound(327, 3) == 121,
            "The first possible root for height 121 should be 327")
    require(cubes[121] == (328**3 + 3, 121) and cubes[122] == (35_948_567, 122),
            "Unexpected locations for heights 121 and 122")

    # Compare only the part independently computed by the bitset scan.
    with Path(__file__).with_name("cubic-records.csv").open(newline="") as f:
        rows = csv.DictReader(f)
        prefix = [(int(r["n"]), int(r["height"])) for r in rows if int(r["n"]) <= limit]
    require(prefix == cubes, "Cubic table disagrees with the scan through 36,000,000")
    print(f"p=3: heights 0 through 122, height 121 first at {cubes[121][0]}")


if __name__ == "__main__":
    require(records_through(2, 384)[-2:] == [(224, 4), (384, 6)],
            "Unexpected square records")
    require(sum(x*x for x in (4, 8, 12, 16)) == 480
            and not has_smaller_representation(480, 2, 16)
            and 16 - lower_bound(480, 2) == 5, "Unexpected gap at 480")
    print("p=2: records at 224 and 384 skip height 5, but g(480) = 5")
    check_cubes()

    for p in range(4, 9):
        positions = check_prefix(p, 62)
        print(f"p={p}: heights 0 through 62, height 62 first at {positions[-1]}")
    for p, d, roots in [
        (4, 1059, (90, 360, 816, 945)),
        (5, 864, (162, 504, 660, 798)),
    ]:
        n, h = check_record_after_power(p, d, roots)
        print(f"p={p}: {n} = {d}^{p} + 1 is a strict record, gap {h - 1} -> {h}")
