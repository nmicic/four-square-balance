# Reproducing the higher-power record checks

These are the original checks. For the extended fourth-power search see
[P-0088: latest results, witness tables and replay commands](https://github.com/nmicic/quartic-414-search/tree/main/p0088).

Run these commands from this directory using Clang or GCC with C++17 and
unsigned 128-bit integer support. Run the jobs one at a time. Each writes
a CSV to standard output and reports smaller-root witnesses and progress
to standard error. Use a fresh directory for the results.

The recorded Linux runs with GCC 13.3 took 30 min 32 s for `quartic 65535`
and between 1 min 38 s and 5 min 57 s per `higher` run. Estimated working
memory is about 2 GiB for `quartic 65535` and 1.5 GiB for the largest
`higher` run. Allow extra space for temporary allocations.

```sh
set -e
out=$(mktemp -d)
echo "$out"
c++ -O3 -std=c++17 quartic.cpp -o "$out/quartic"
c++ -O3 -std=c++17 higher.cpp -o "$out/higher"
"$out/quartic" 65535 > "$out/quartic.csv" 2> "$out/quartic.log"
"$out/higher" 4 10000 > "$out/p4.csv" 2> "$out/p4.log"
for p in 5 6 7 8; do
    "$out/higher" "$p" 16000 > "$out/p$p.csv" 2> "$out/p$p.log"
done
shasum -a 256 "$out"/*.csv
```

Check the exit codes before using any CSV. A solver stops with a nonzero
exit if it cannot certify a height in its search window. That would leave
the height unresolved. It would not prove a skip.

## What each row certifies

The columns are height, first possible largest root $d$, and offset $u$.
The [fourth-power solver](quartic.cpp) adds a column for the location
$n=d^4+u$. The [general solver](higher.cpp) leaves $n=d^p+u$ implicit.
For example, the fourth-power row `2185,7461,16` locates the record at
$7461^4+16$.

For a positive height $h$, both programs choose the least $d$ with
$d^p\le 4(d-h)^p$ and $d\ge h$. By the [bound](../README.md#the-first-possible-root),
no earlier input below $d^p$ can reach $h$. Each candidate $d^p+u$ uses
three other roots whose powers sum to $u$. Candidates are tested in order
while $d^p+u\le4(d-h)^p$. If the candidate has no representation with
all roots below $d$, its gap is $h$. Every prior candidate has a
smaller-root witness. Any earlier input in this interval with gap at least
$h$ would need minimax root at least $d$, and the offsets searched here
keep the input below $(d+1)^p$. Thus the first success is the record.

The general solver tries all three-power offsets below $3^p$. It inserts
all pairs with both roots below $d$ into a hash table. For each possible
pair of largest roots $k\ge c$, it looks up the remaining sum, requiring
both stored roots to be at most $c$. The residue selects the bucket only.
Equality is tested on full integer powers.

The fourth-power solver tries all three-power offsets below $5^4$.
For pure powers it removes factors of 2 and 5 from $d$: fourth powers
are 0 or 1 modulo 16 and modulo 5, so divisibility of the sum by 16
or 5 forces divisibility of every root by 2 or 5, respectively.
For a target congruent to 1 or 2 modulo 5, exactly one or two roots
are coprime to 5. Their powers must sum to the target modulo 625.
The remaining roots can be divided by 5 and tested with smaller pair
tables. Other targets use an exact pair search, split into batches.

## Expected results

The two solvers agree on every location through fourth-power height 2928.
The extended fourth-power run reaches 19194, with 296 nonzero offsets.
The shorter run with root limit 32768 reaches 9597, with 124 nonzero
offsets. The remaining runs reach
3874, 3300, 2874 and 2545 respectively. These SHA-256 digests include
the CSV header and LF line endings:

```text
ad7b3fdfcf4611050087919ddc1501f5a0cacc685c627e85f0911fd0d4c6a30d  quartic.csv
8e812d9b85fbd3139bd40b428eab3ec99bdc17634a7c6f152064e06d2b8e7632  p4.csv
7f404bcc8b879ed08e7789890d2b277c774ba2d58d200db163ee5603203ecf8a  p5.csv
98773453b4c1fd0bc6e919196a8c71713c572a849bf0a0602ddb9628405272dc  p6.csv
b39073fe856a94686b535b94f9942bdfe4f70b4a596945647ae3c589ad2def63  p7.csv
405d24073b78daf119aa5e019a1a60e17b6a35212a4738a16ba94a6a69336d3a  p8.csv
```

## Height 98945

This is a separate check of [one first occurrence](../README.md#when-every-eligible-fourth-power-fails),
not a scan of all heights up to 98945. It took about 5 minutes on one
CPU core in the Linux test run. Run it from this directory:

```sh
c++ -O3 -std=c++17 height_98945.cpp -o /tmp/height_98945
/tmp/height_98945
```

[The verifier](height_98945.cpp) checks the four identities, pairwise
coprimality, three scaling factors and interval endpoints at compile time.
At run time it searches for four roots below $337820$ whose fourth powers
sum to $n=337820^4+1$. Success prints
`First occurrence of height 98945: 337820^4 + 1.` and exits with status 0.

Since $n$ is 1 modulo 16 and modulo 5, exactly one root $x$ is odd and
exactly one root is not divisible by 5. There are two cases:

- If $x$ is not divisible by 5, the other three roots are multiples of
  10. Choose the largest of those as $y$, so the other two are at most $y$.
- Otherwise the root $y$ not divisible by 5 is even, and its fourth
  power is 1 modulo 625. Enumerate all such even classes modulo 1250.
  The remaining two roots are again multiples of 10.

In both cases divide the remainder by $10^4$. To test whether the
quotient is $a^4+b^4$ with $0\le a\le b$ under the root bound, start
with the smallest $a$ and largest $b$. If the sum is too small, increase
$a$; if too large, decrease $b$. Monotonicity excludes every pair
discarded this way.
