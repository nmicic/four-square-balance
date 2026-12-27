# Record heights for sums of four like powers

Nenad Micic · Original question 7 December 2026 · Revised question 16 December 2026 · Note updated 26 December 2026

**Open question.** For every integer $p\ge 4$, do successive strict records
of the balance gap for four nonnegative $p$-th powers always increase by one?

**[Explore the interactive visualization](https://nmicic.github.io/four-square-balance/problems/four-like-powers-balance-record-jumps/viz/index.html)** · [Compare first arrivals](https://nmicic.github.io/four-square-balance/problems/four-like-powers-balance-record-jumps/viz/index.html#first-arrivals) · [Inspect all 146 blocked bands](https://nmicic.github.io/four-square-balance/problems/four-like-powers-balance-record-jumps/viz/index.html#blocked-powers) · [Evidence by exponent](https://nmicic.github.io/four-square-balance/problems/four-like-powers-balance-record-jumps/viz/index.html#evidence)

[Left to Solve P-0088](https://lefttosolve.com/p/do-balance-gap-records-for-four-p-th-powers-always-increase-p-0088) · [Original note](https://doi.org/10.5281/zenodo.25310434)

**Latest P-0088 research (p = 4):** [results, tables and verification code](https://github.com/nmicic/quartic-414-search/tree/main/p0088) · [Raw Markdown](https://raw.githubusercontent.com/nmicic/quartic-414-search/main/p0088/README.md).

**Related visualizations:** [Split a fourth power](https://nmicic.github.io/four-square-balance/problems/four-like-powers-balance-record-jumps/viz/index.html#split-a-fourth-power) · [Full catalog viewer](https://nmicic.github.io/quartic-414-search/research/catalog-nesting/viz/index.html) · [Symbolic families](https://nmicic.github.io/quartic-414-search/research/catalog-nesting/viz/index.html#families). Further splitting preserves the sum but changes the number of terms.
The [20M summary below](#fourth-powers-through-root-20000000) uses the archived v1.0.0 data.

The original question allowed $p=3$. The [cubic counterexample](cubic-counterexample/README.md)
disproves that version. Here are two jumps; neither example requires a
claim about the earliest jump.

| Exponent | Consecutive record locations | Heights | Skipped |
| --- | --- | --- | --- |
| 2 | 224 and 384 | 4 to 6 | 5 |
| 3 | 428,263,451,158 and 428,664,875,278 | 2,788 to 2,790 | 2,789 |

For instance $480=4^2+8^2+12^2+16^2$ has gap 5, but 6 is already a record.

## Definition

Fix an integer $p\ge 2$. Let $R_p$ consist of the positive integers with a
representation

$$
n=a^p+b^p+c^p+d^p,\qquad 0\le a\le b\le c\le d,\qquad a,b,c,d\in\mathbb Z.
$$

For $n\in R_p$, let $M_p(n)$ be the least possible largest root $d$, and
let $L_p(n)$ be the least nonnegative integer $m$ with $4m^p\ge n$.
The balance gap is $g_p(n)=M_p(n)-L_p(n)$. Ignore integers outside $R_p$.

A **record location** is an $r\in R_p$ with $g_p(r)>g_p(k)$ for every
$k\in R_p$ smaller than $r$. Its **height** is $g_p(r)$. The first record
is at 1 with height 0.

**Revised question.** Prove or disprove the following. For every integer $p\ge 4$, if $r<s$ are record locations
with no record location strictly between them, then $g_p(s)=g_p(r)+1$.

Equivalently, let $N_p(h)$ be the first $n\in R_p$ with $g_p(n)\ge h$.
Must $g_p(N_p(h))=h$ for every integer $h\ge 1$ and every $p\ge 4$?

## Why the order matters

For each fixed $p\ge 2$, every nonnegative integer $h$ occurs infinitely
often as a gap. In particular, $N_p(h)$ exists.

**Reason.** Put $q=4h+1$ and take $n_D=3D^p+(D-q)^p$ for integers $D>q$.
For all sufficiently large $D$,

$$
4(D-h-1)^p < n_D < 4(D-h)^p.
$$

The leading coefficients agree, and the coefficients of $D^{p-1}$ are
$-4p(h+1)$, $-pq$ and $-4ph$, respectively. Thus $L_p(n_D)=D-h$.

Suppose infinitely many such $D$ admitted a representation with every
root below $D$. Write the four roots as $D-e_i$. Then $1\le e_i\le q$:
a root below $D-q$ would make the sum too small even with three roots
equal to $D$. Some fixed tuple of deficits would therefore recur infinitely
often. For that tuple,

$$
\sum_{i=1}^4(D-e_i)^p=3D^p+(D-q)^p
$$

would be a polynomial identity. Comparing the coefficients of $D^{p-1}$
and $D^{p-2}$ gives $\sum e_i=q$ and $\sum e_i^2=q^2$. This contradicts
$\sum e_i^2<(\sum e_i)^2$ for four positive deficits. Hence for all
sufficiently large $D$, $M_p(n_D)=D$ and $g_p(n_D)=h$.

For $p\ge 4$, the open question is whether a larger gap can appear **before** the first
occurrence of $h$.

## The first possible root

If $M_p(n)=d$, then $n\ge d^p$ and

$$
g_p(n)\le B_p(d)=d-L_p(d^p)=\lfloor (1-4^{-1/p})d\rfloor.
$$

The bound increases by at most one per root. Let $d$ be the first root for
which $B_p(d)=h$. No input below $d^p$ can reach $h$. A smaller-root
representation of $d^p$ may delay the record, so this alone does not
settle the question.

**What a skip would require.** If height $h$ is skipped, then for **every**
$d$ with $B_p(d)=h$, the number $d^p$ must be a sum of four $p$-th powers
with all roots smaller than $d$. Otherwise $g_p(d^p)=h$, and no earlier
input could have a larger gap. The first occurrence of $h$ would then
be a record.

For $p\ge 6$ a single such identity would contradict the
Lander-Parkin-Selfridge conjecture: after dropping zeros, there would be
at most five positive terms across the two sides, fewer than $p$.
The authors asked whether such equalities are impossible in their
[1967 survey, p. 458, question (c)](https://doi.org/10.1090/S0025-5718-1967-0222008-0).
An affirmative answer would settle the record question for $p\ge 6$,
but not for $p=4$ or $5$. One identity alone does not imply a skip.

For $p=4$ there is an unconditional infinite family of record heights.
Take $d=2^a5^b$ with $a,b\ge 0$. Fourth powers are 0 or 1 modulo 16
and modulo 5. Divisibility of their sum by 16 or by 5 forces all four
roots to be even or divisible by 5, respectively. Repeated division
reduces any representation of $d^4$ to one of 1, so $M_4(d^4)=d$.
Consequently $B_4(d)$ is a record height, though $d^4$ need not be its
first location.

**Example for fourth powers.** For $h=2185$ the first possible root is
$d=7461$. The table gives representations of $d^4+u$ with a smaller
maximum for each possible offset below 16.

| $u$ | Four roots |
| ---: | --- |
| 0 | 1305, 2130, 4152, 7260 |
| 1 | 0, 4641, 4935, 6722 |
| 2 | 1, 4641, 4935, 6722 |
| 3 | 1731, 2957, 4897, 7027 |

No integer from 4 through 15 is a sum of three nonnegative fourth powers.
At $7461^4+16=3{,}098{,}761{,}560{,}243{,}457$ the roots $(0,0,2,7461)$
are optimal, and $L_4=5276$. The two [exact searches](checks/README.md)
independently give this first occurrence of height 2185.

## When every eligible fourth power fails

For a height $h>0$, call a root $d$ *eligible* if $B_4(d)=h$. Call it
*blocked* if $d^4$ has a representation with every root smaller than $d$.
**Infinitely many heights have all their eligible roots blocked.**
This happens for intervals of three roots and for intervals of four.
It does not imply a skip: an input slightly larger than a pure fourth
power may still set the record.

**Example.** At height $98945$ the eligible roots are exactly
$337820,337821,337822$. They equal $20\cdot16891$, $957\cdot353$ and
$2\cdot168911$, respectively. Each row below gives four smaller roots
whose fourth powers sum to $b_i^4$. Scaling the first three rows by
the indicated factors blocks all three eligible roots.

| $i$ | $b_i$ | Smaller roots |
| ---: | ---: | --- |
| 0 | 16891 | 412, 10850, 11015, 15160 |
| 1 | 353 | 30, 120, 272, 315 |
| 2 | 168911 | 7320, 32427, 133050, 149500 |
| 3 | 2501 | 1130, 1190, 1432, 2365 |

These identities appear in [Wroblewski's table](https://www.math.uni.wroc.pl/~jwr/eslp/414.txt).
Yet the **first** input reaching height $98945$ is $n=337820^4+1$.
No smaller input than $337820^4$ can reach that height, and the first
row rules out $337820^4$ itself. At $n$, the roots $(0,0,1,337820)$
are optimal by an [exhaustive check](checks/README.md#height-98945).
Since $L_4(n)=238875$, the gap is $98945$.

**Why it happens infinitely often.** The four $b_i$ are pairwise
coprime. By the Chinese remainder theorem, the congruences
$d\equiv-i\pmod{b_i}$ for $0\le i\le3$ give an arithmetic progression
of positive starts $d$. For each such start the four roots
$d,d+1,d+2,d+3$ are blocked by scaling the corresponding rows.

Put $\alpha=1-1/\sqrt{2}$, $h=\lfloor\alpha d\rfloor$ and
$t=\alpha d-h$. Since $B_4(d+j)=h+\lfloor t+j\alpha\rfloor$, the
eligible interval starts at $d$ when $0<t<\alpha$. Its length is

- four if $0<t<1-3\alpha$;
- three if $1-3\alpha<t<\alpha$.

Both intervals are nonempty since $1/4<\alpha<1/3$. Along the
progression, $\alpha d$ advances by an irrational step. Its fractional
parts therefore visit each interval infinitely often by density of
irrational rotations. In either case all eligible roots are blocked.
This argument concerns only the pure powers; it says nothing about
which offsets succeed at those heights.

## Finite evidence

In the original scans below, the strict record heights run from 0 to the
indicated height in steps of one. The last column counts positive heights
whose first occurrence was later than the first possible $d^p$.

| $p$ | Roots tested through | Last height | Delayed |
| ---: | ---: | ---: | ---: |
| 4 | 65,535 | 19,194 | 296 |
| 5 | 16,000 | 3,874 | 26 |
| 6 | 16,000 | 3,300 | 0 |
| 7 | 16,000 | 2,874 | 0 |
| 8 | 16,000 | 2,545 | 0 |

For fourth powers the 296 nonzero offsets are 265 ones, 23 twos, seven threes
and one 16. For fifth powers all 26 offsets are 1. In this sample the
delays for fifth powers occur exactly when the first possible root is a
multiple of 144. In each such case the pure power has a smaller-root
representation obtained by scaling the
[Lander and Parkin identity (1966)](https://doi.org/10.1090/S0002-9904-1966-11654-3):

$$
27^5+84^5+110^5+133^5=144^5.
$$

Scaling explains why those pure powers fail. The search separately checks
that adding 1 suffices in each tested case. These are finite observations.

The [extended checks](viz/checks/README.md) cover powers 5 and 8 through
12, plus 16 and 18. For fifth powers, assuming the nonnegative search in
[Braun, Tables 1 and 3](https://arxiv.org/pdf/2603.05549v4#page=7) is
complete, the exact prefix reaches height 5,264 and the no-skip check
reaches 668,311. For 4,607 heights in that range the first location
is bounded but not determined. No coverage is implied for exponents
13, 14, 15 or 17.

## Fourth powers through root 20,000,000

The [quartic search](https://github.com/nmicic/quartic-414-search/tree/main/p0088)
found **no skipped height from 1 through 5,857,864** for $p=4$.
This finite result depends on the coverage of the positive and zero-root
tables and on the smaller-root searches. The general question remains open.

For each height $h$, consider the band of roots with $B_4(d)=h$. One
input with gap $h$ before the next band's first fourth power rules out a
skip. It need not be the earliest input with that gap.

| What works in the band | Heights |
| --- | ---: |
| The first eligible fourth power | 5,619,795 |
| A later fourth power, after the first is blocked | 237,923 |
| Only a nonzero offset: every pure fourth power is blocked | 146 |

The search used 92,026 primitive positive identities and six primitive
identities with a zero, including multiples of both kinds. The final band
extends to 20,000,002, but root 20,000,000 already provides a witness.
In each of the 146 fully blocked bands, a separate search also found a
witness with just two distinct positive auxiliary roots and one zero.
For example, at height 5,540,308 all four pure powers fail, but
$18915795^4+150^4+650^4$ works. This need not be the first location.

**Exact first locations** are known for the entire prefix through height
146,446 (root limit 500,000). Of these heights, 3,615 are delayed:
3,261 by 1, 267 by 2, 82 by 3, four by 16 and one by 18.
At $d=432684$ the earlier possible offsets $0,1,2,3,16,17$ are all
blocked; $18=1^4+1^4+2^4$ is the first that works. This prefix is part
of the larger count above.

Blocking can persist: [two constructions](https://github.com/nmicic/quartic-414-search/blob/main/p0088/CONSECUTIVE.md)
give infinitely many runs of 3,529 heights with all pure powers blocked,
and separately runs of 28 heights where even a single auxiliary fourth
power cannot suffice. Neither rules out offsets with two or three roots.

## Reproduction

- [Methods and checksums](checks/README.md) for the original scans.
- [20M catalog, witness tables and replay instructions](https://github.com/nmicic/quartic-414-search/tree/main/p0088#reproduce)
  ([original data release](https://doi.org/10.5281/zenodo.25642429) · [v1.1.0 with the nesting viewer](https://doi.org/10.5281/zenodo.25676826)). Checking
  the sums alone does not exclude smaller-root representations.
- [Visualization data and checks](viz/README.md).
- [Cubic counterexample](cubic-counterexample/README.md) with its own verifier.
- [Short Python check](check_records.py): run `python3 check_records.py`.
  This checks the square examples, a cubic scan through 36,000,000,
  heights 0 through 62 for $p=4,\ldots,8$, and two later examples.
- [Short C++ check](higher_powers.cpp) for heights 0 through 546 at $p=4,\ldots,8$:
  compile with `c++ -O3 -std=c++17 higher_powers.cpp -o /tmp/higher_powers`
  and compare `/tmp/higher_powers` with [its expected output](higher_results.txt).
- [Original cubic table](cubic-records.csv) through height 546, generated by
  [cubic_records.cpp](cubic_records.cpp). This prefix predates the cubic jump.
- [Lean statement](four-like-powers-balance-record-jumps.lean) for the revised question only.
  The proof is left open (`sorry`).

## Background

The [September family note](https://github.com/nmicic/four-square-balance/blob/e6e02d93271e7f61e58d3a13b623652189a8888a/extra-observations/EXTRA_OBSERVATIONS.md)
uses $A_p$ for the minimum denoted here by $M_p$.
For $p=2$, $M_2(n)$ is [OEIS A122921](https://oeis.org/A122921) and
the gap record locations are [A396760](https://oeis.org/A396760).
The [family viewer](https://nmicic.github.io/four-square-balance/viz/power-balance/balance.html)
shows the original shorter scans for $p=2,\ldots,7$.
