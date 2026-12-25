# Reproduce the record checks

An **exact location** is the first input to reach a height. A **witness**
reaches it before any larger gap is possible. This rules out a skip even
when the earliest input is unknown. All results here have finite limits.
The [general question](https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps)
remains open.

For inputs from `d^p` up to but excluding `(d+1)^p`, the largest root
cannot exceed `d`. Let `m` be the smallest integer with `4m^p ≥ d^p`.
The gap is at most `d − m`. At the first root where this bound reaches
a height, ruling out all smaller roots for `d^p` gives its exact first
location.

Run the commands from this directory in one terminal. They use Python
3.9+, Node.js and a C++17 compiler such as Clang or GCC with unsigned
128-bit integer support. The arithmetic checks need no extra packages,
network or GPU. Keep the saved results intact by writing new files to
a temporary directory. Each `cmp` is silent when the two files agree.

```sh
out=$(mktemp -d)
echo "$out"
```

## Squares, cubes and the original scans

The [square data](https://github.com/nmicic/four-square-balance/blob/v1.0.0/data/record_decompositions_verified.txt)
list 37 records below one billion. The [cubic verifier](https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps/cubic-counterexample)
checks the consecutive heights 2,788 and 2,790. It leaves open whether
an earlier cubic jump exists. These files and the [original scans for
exponents 4 through 8](https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps/checks)
are in the linked archive. The original exact heights end at 19,194,
3,874, 3,300, 2,874 and 2,545 respectively.

## Fourth powers

See the [20M witness tables and replay instructions](https://github.com/nmicic/quartic-414-search/tree/v1.0.0/p0088#reproduce)
and the [offline bundle instructions](../README.md#fourth-power-data).
The exact prefix ends at height 146,446, with no skipped height found
through 5,857,864 assuming full table coverage and correct smaller-root searches.

## Fifth and eighth powers

```sh
node verify-offsets.cjs > "$out/fifth.jsonl"
cmp fifth-offset-run.jsonl "$out/fifth.jsonl"
node verify-eighth.cjs > "$out/eighth.json"
cmp eighth-run.json "$out/eighth.json"
```

For fifth powers, [Braun’s Tables 1 and 3](https://arxiv.org/pdf/2603.05549v4#page=7)
give two primitive targets for nonnegative roots through 2,760,000.
Assuming that search is complete, the only blocked roots are multiples
of 144 or 85,359. The local search checks nine inputs of the form
`d^5 + 1` directly. Together these results give exact first locations
through height 5,264 and no skipped heights through 668,311. For 4,607
heights the first input is still bounded only. The first is 5,265. The exact prefix uses the original 26 delays and the nine new ones; it does not treat the later upper bounds as exact locations.

The eighth-power check rules out smaller roots at each pure power
through root 60,000. It uses about 144 MB for pair sums and checks
possible matches with full integers. This gives exact locations through
height 9,546.

To generate CSVs beyond the original scans, allow about 45 MB of disk
space. Keep the input locations as decimal text when importing them
into a spreadsheet. The generator assumes the preceding checks passed.

```sh
node generate.cjs "$out" 5 > "$out/fifth-counts.json"
cmp fifth-counts.json "$out/fifth-counts.json"
node generate.cjs "$out" 8 > "$out/eighth-counts.json"
cmp eighth-counts.json "$out/eighth-counts.json"
```

## Ninth through eleventh powers

```sh
c++ -O3 -std=c++17 ninth_to_eleventh.cpp -o "$out/check-9-11"
"$out/check-9-11" > "$out/9-11.txt"
cmp ninth_to_eleventh.txt "$out/9-11.txt"
```

At the first eligible root for each height, the program matches sums
of two powers for exponents 9 and 11. For exponent 10 it rules out smaller
roots using residues modulo `11^10`. Allow about 1.5 GiB of working
memory. The root limit of 16,000 yields exact first locations through
heights 2,284, 2,071 and 1,894 respectively.

## Twelfth, sixteenth and eighteenth powers

### Lattice replay

```sh
node verify-power-lattices.cjs > "$out/lattice.jsonl"
cmp lattice-replay.jsonl "$out/lattice.jsonl"
```

| Exponent | Roots checked through | Exact heights through | Last record input |
| ---: | ---: | ---: | ---: |
| 12 | 787,839,540 | 85,954,303 | 787,839,534¹² |
| 16 | 79,032,324,382 | 6,559,363,379 | 79,032,324,372¹⁶ |
| 18 | 21,449,666,921,488 | 1,589,962,731,897 | 21,449,666,921,487¹⁸ |

For each exponent `p`, take the prime `q = p + 1`. After cancelling
common factors, exactly one root `x` can be coprime to `q`. Then
`x^p` and `d^p` must agree modulo `q^p`. The program lists the possible
ratios of these roots modulo `q^p`. Each ratio defines a lattice of
integer pairs. The program checks the lattice basis and enumerates every
pair within the bounds, then tests the remaining three powers modulo
other prime powers. In [the saved results](lattice-replay.jsonl), use
`limit` for the verified range. The larger search bound `D` may include
a pair that passes these tests. A pair alone does not give a four-root sum.

### The extra test used by the viewer

Each of the three largest runs has just one surviving pair. The other
three roots must have the form `q × a`, `q × b` and `q × c`. Therefore

    T = (d^p − x^p) / q^p = a^p + b^p + c^p

Divide by `q` again. Each power on the right leaves 0 or 1, so a valid
sum leaves 0, 1, 2 or 3. The remainders below exclude every remaining
pair. That extends the verified range to the full `D` of each run.

| Exponent | T mod q | Roots checked through | Exact heights through | Last record input |
| ---: | ---: | ---: | ---: | ---: |
| 12 | 9 | 787,839,541 | 85,954,303 | 787,839,534¹² |
| 16 | 10 | 100,000,000,000 | 8,299,595,679 | 99,999,999,994¹⁶ |
| 18 | 9 | 30,000,000,000,000 | 2,223,758,631,381 | 29,999,999,999,997¹⁸ |

After matching the saved lattice results, recompute these three endpoints with
the [viewer’s data generator](../records.py). This command only reads
the local data. It requires no adjacent research directories.

```sh
python3 -B ../records.py --check
```

No range is implied for exponents
13, 14, 15 or 17.

### Earlier twelfth-power check

Two smaller checks cover the first 10 million roots for exponent 12.
Node sorts residues using about 74 MB for the array. Python generates
matching pairs by lifting roots one digit at a time. Both methods rule
out all nine pairs remaining after common factors are removed, giving
height 1,091,012.

```sh
node verify-p12.cjs > "$out/twelfth.json"
cmp replay.json "$out/twelfth.json"
python3 twelfth.py
```
