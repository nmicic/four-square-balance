"""Verify the finite p = 12 result using Python 3 and exact integers.

Run python3 twelfth.py. No input files or third-party packages are needed.

Suppose d^12 is a sum of four twelfth powers of roots strictly below d.
Twelfth powers are 0 or 1 modulo 16, 5, 7 and 13. If 2, 5, 7 or 13
divides d, the corresponding congruence forces every root to share that
factor. Cancel it from all five roots. Thus a smallest counterexample
has d coprime to all four primes. Zeros and repeated roots are allowed.

For such a d, exactly one summand root x is nonzero modulo 13. Hence
x^12 = d^12 modulo 13^12. Instead of storing and sorting residues,
enumerate x/d modulo 13^12 by lifting the twelfth roots of unity.
"""

from collections import Counter


LIMIT = 10_000_000


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unit_roots(prime, target, digits=12):
    """All unit solutions of z^12 = target modulo prime^digits.

    Try every possible next digit of each surviving prefix. This also
    works for prime = 2, where a prefix may have multiple lifts.
    """
    roots = [z for z in range(1, prime) if (z**12 - target) % prime == 0]
    modulus = prime
    for _ in range(1, digits):
        next_mod = modulus * prime
        roots = [z for r in roots for z in range(r, next_mod, modulus)
                 if pow(z, 12, next_mod) == target % next_mod]
        modulus = next_mod
    return roots


def matching_pairs(limit, digits=12):
    """Return all 13-unit pairs 0 < x < d <= limit with equal residues."""
    modulus = 13**digits
    require(2 * limit < modulus, "range too wide for a single signed residue")
    ratios = unit_roots(13, 1, digits)
    require(len(ratios) == 12, "incomplete set of twelfth roots of unity")
    pairs = []
    half = modulus // 2
    # Ratios come in pairs r, -r. The signed residue of r*d with smallest
    # absolute value gives the only possible x from either sign. The pair
    # 1, -1 gives x = d, excluded by the strict bound.
    for r in ratios:
        if not 1 < r <= half:
            continue
        residue = 0
        for d in range(1, limit + 1):
            residue += r
            if residue > half:
                residue -= modulus
            if -d < residue < d and d % 13:
                pairs.append((d, abs(residue)))
    return pairs


def rejection(x, remainder, cap):
    """Test whether remainder could be y^12 + z^12 + w^12 with roots <= cap.

    For each q exactly one of x, 13y, 13z, 13w is a unit modulo q.
    If x is that unit, all three remaining roots are multiples of q.
    Otherwise a unit root <= cap must solve t^12 = remainder mod q^12.
    """
    for q in (2, 5):
        if x % q:
            if remainder % q**12:
                return q
        elif not any(t <= cap for t in unit_roots(q, remainder)):
            return q
    return None


def controls():
    # Compare every lifted pair to a direct, small exhaustive search.
    small = 250
    direct = [(d, x) for d in range(1, small + 1) if d % 13
              for x in range(1, d) if (d**12 - x**12) % 13**3 == 0]
    require(len(direct) == 132 and sorted(matching_pairs(small, 3)) == direct,
            "small exhaustive comparison failed")

    for prime, modulus in ((2, 16), (5, 5), (7, 7), (13, 13)):
        require(all(pow(x, 12, modulus) == int(x % prime != 0)
                    for x in range(modulus)), "descent congruence failed")

    # Genuine four-term sums satisfying the required unit conditions.
    # These are controls for the filters, without assuming the total
    # is itself a twelfth power. Exercise zeros, repeats and both branches.
    for x, y, z, w in [(1, 0, 0, 0), (2, 35, 0, 0), (5, 14, 70, 70),
                       (10, 7, 0, 0), (70, 71, 70, 70)]:
        total = x**12 + (13*y)**12 + (13*z)**12 + (13*w)**12
        require(all(total % m == 1 for m in (16, 5, 7, 13)),
                "invalid planted sum")
        remainder = (total - x**12) // 13**12
        require(rejection(x, remainder, max(y, z, w)) is None,
                "a valid planted sum was rejected")
    require(rejection(10, 1, 1) is None and rejection(10, 1, 0) == 2,
            "inclusive root cap failed")


def first_true(lo, hi, test):
    while lo < hi:
        mid = (lo + hi) // 2
        if test(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo


def endpoint():
    # Once all pure powers are optimal, no gap in [d^12,(d+1)^12) can
    # beat d-L(d^12). This bound is floor((1-2^(-1/6))*d), so it rises
    # by 0 or 1. Its first rise to height h gives the exact input d^12.
    def cap(d):
        return first_true(0, d, lambda m: 2 * m**6 >= d**6)

    h = LIMIT - cap(LIMIT)
    d = first_true(h, LIMIT, lambda r: 2 * (r-h)**6 >= r**6)
    m = cap(d)
    require((h, d, m) == (1_091_012, 9_999_993, 8_908_981),
            "unexpected endpoint")
    require(4 * (m-1)**12 < d**12 <= 4 * m**12 and d-m == h
            and 4 * (d-1-h)**12 < (d-1)**12, "endpoint inequalities failed")
    return h, d, m


def main():
    controls()
    pairs = matching_pairs(LIMIT)
    modulus = 13**12
    repeated = set()
    excluded = Counter()
    for d, x in pairs:
        difference = d**12 - x**12
        require(0 < x < d and difference % modulus == 0,
                "incorrect lifted pair")
        repeated.add(pow(d, 12, modulus))
        if d % 2 and d % 5 and d % 7:
            q = rejection(x, difference // modulus, (d-1)//13)
            require(q is not None, f"unresolved pair d={d}, x={x}")
            excluded[q] += 1
    require(len(pairs) == len(set(pairs)) == 19 and len(repeated) == 15
            and excluded == {2: 5, 5: 4},
            "unexpected residue or exclusion counts")
    h, d, m = endpoint()
    print(f"Controls passed. Checked roots 1 through {LIMIT:,} for p = 12.")
    print(f"{LIMIT - LIMIT//13:,} roots coprime to 13, {len(repeated)} repeated "
          f"residues modulo 13^12, {len(pairs)} matching pairs.")
    print(f"{sum(excluded.values())} pairs after descent. "
          f"{excluded[2]} excluded modulo 2^12, {excluded[5]} modulo 5^12, "
          "0 survivors.")
    print(f"Each height from 1 to {h:,} sets a record. "
          f"The last starts at {d:,}^12 with L = {m:,}.")


if __name__ == "__main__":
    main()
