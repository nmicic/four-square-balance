# Consecutive cubic records skip height 2789

For four nonnegative cubes the [balance gap](../README.md#definition)
has two consecutive strict records:

| Input | Minimizing roots | $M_3$ | $L_3$ | Gap |
| ---: | --- | ---: | ---: | ---: |
| $A=428263451158$ | 112, 349, 412, 7537 | 7537 | 4749 | 2788 |
| $B=428664875278$ | 43, 43, 154, 7540 | 7540 | 4750 | 2790 |

This finite computer-assisted argument disproves the original conjecture
for all exponents starting at 3. It does not assert that this is the
earliest jump for cubes.

## Check the two minima

Both inputs are 4 modulo 9. Cubes modulo 9 are $0,1,-1$, so all four
cubes must be 1 modulo 9. Each root is therefore 1 modulo 3.
For each input [verify.cpp](verify.cpp) forms every sum of two cubes
of such roots strictly below the proposed maximum. No two sums, even
allowing repetition, add to the input. This excludes every smaller
maximum. The stated lower bounds follow by cubing consecutive integers.

## Exclude earlier gaps

For a target height $h$ and cutoff $T$, suppose $n<T$ and $g_3(n)\ge h$.
Writing $d=M_3(n)$ gives

$$
d^3\le n\le\min(T-1,4(d-h)^3).
$$

Also $g_3(n)\le d-L_3(d^3)$, a nondecreasing function of $d$.
It is 2787 at 7534 and 2788 at 7537. Since $A<7538^3$ and $B<7541^3$,
only the six rows below need to be tested.

In a minimizing representation, $n=d^3+u$ where $u$ is a sum of three
nonnegative cubes. The verifier enumerates every distinct such offset
from zero through the inclusive upper bound.

| Cutoff $T$ | Height $h$ | Root $d$ | Maximum $u$ | Distinct offsets | Uncovered |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 2788 | 7535 | 66,907,517 | 6,823,403 | 0 |
| A | 2788 | 7536 | 167,021,312 | 16,941,522 | 0 |
| A | 2788 | 7537 | 113,848,004 | 11,573,103 | 0 |
| B | 2789 | 7538 | 96,762,124 | 9,845,277 | 0 |
| B | 2789 | 7539 | 174,343,458 | 17,680,067 | 0 |
| B | 2789 | 7540 | 3,811,277 | 401,186 | 0 |

For each candidate the search finds a representation with every root
strictly below $d$, contradicting minimality. The row for 7539 extends
past $7540^3$ to $B-1$.

The first three rows show that **A is the first location of height 2788**.
The last three show that every gap before B is at most 2788. Since the gap
at B is 2790, A and B are consecutive strict records. Height 2789 cannot
be a record even if it occurs later.

## How coverage is verified

For a sorted competing tuple $a\le b\le c\le k<d$, the first pair satisfies
$a^3+3b^3\le B$. The program stores all pair sums under this restriction.
In particular $b<7535$, so even a match with $b>c$ gives four roots below
$d$ after sorting. The larger pair satisfies $4k^3\ge d^3$ and
$k^3+3c^3\ge d^3$. For each such pair, the verifier marks offsets obtained
from the stored sums in the required interval and residue class modulo 9.
Each job has fixed $d$ and fixed total residue, so dividing its offsets
by 9 and taking the integer part is injective within that job.

Run from this directory with a C++17 compiler:

```sh
c++ -O3 -std=c++17 -pthread verify.cpp -o /tmp/verify-cubic
/tmp/verify-cubic
```

The verifier uses three worker threads. A failed minimum, a different
candidate count or an uncovered offset gives a nonzero exit status.
[Expected output](result.txt).
