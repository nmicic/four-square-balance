# Four like powers · Record jumps

[Open the viewer](https://nmicic.github.io/four-square-balance/problems/four-like-powers-balance-record-jumps/viz/index.html) · [Problem note](../README.md) · [Latest quartic P-0088 research](https://github.com/nmicic/quartic-414-search/tree/main/p0088)

Open [index.html](index.html) directly in a modern browser for offline use.
Keep the JavaScript and CSS files together. Calculations run locally;
external references open online.

## First arrivals

For each height, compare the earliest possible input with the first
input whose gap **reaches or exceeds** that height and the first whose
gap **equals** it. If a larger gap gets there first, the height is skipped
as a record, even if it occurs later.

- **Record jumps:** the gap for squares jumps from 4 to 6 at input 384.
  Gap 5 first occurs at 480. See the [square input table](../../../data/gap_table_1_20000.csv)
  and [record decompositions](../../../data/record_decompositions_verified.txt).
- **First arrivals:** compare the cubic jump from 2,788 to 2,790 with
  the two delayed records at 2,765 and 2,766. For fourth powers try
  126,730: offsets 0, 1, 2, 3, 16 and 17 fail before 18 works.
- **Blocked powers:** compare both witness tables for any of the 146
  bands. For band 1 the general offset +1 gives the first location.
  In band 138 all four pure powers fail but adding 150⁴ + 650⁴ works.
  A two-root offset uses two distinct positive auxiliary roots and a zero.
- **Split a fourth power:** each substitution adds three terms, so a
  longer decomposition does not certify anything about four-term records.
  The six examples in [arrival-data.js](arrival-data.js) are selected
  branches, not a census. One includes a zero; the [nesting study](https://github.com/nmicic/quartic-414-search/tree/main/research/catalog-nesting)
  counts positive splits only. Explore the [full viewer](https://nmicic.github.io/quartic-414-search/research/catalog-nesting/viz/index.html) and
  [symbolic families](https://nmicic.github.io/quartic-414-search/research/catalog-nesting/viz/index.html#families) in the companion project.
- **Root shapes:** the first 512 distinct positive sums for each exponent
  are computed in the browser. The projections omit one coordinate each.
  Integer comparisons use exact arithmetic; plotted coordinates are rounded.
- **Evidence:** the exact fourth-power prefix ends at height 146,446.
  The larger no-skip check through 5,857,864 does not give every first
  location. See the [original scans](../checks/README.md) and
  [extensions for powers 5, 8 through 12, 16 and 18](checks/README.md).
  The fifth-power chart stops at the contiguous exact prefix, height 5,264.
  The larger no-skip check through 668,311 uses Braun's nonnegative tables.

## Fourth-power data

The offline [data.js](data.js) uses [quartic-414-search v1.0.0](https://github.com/nmicic/quartic-414-search/tree/v1.0.0/p0088)
([archive](https://doi.org/10.5281/zenodo.25642429)). From this directory,
pass the root of that checkout to the builder:

~~~sh
python3 -B build_quartic.py /path/to/quartic-414-search --check
~~~

Omit `--check` to regenerate the file. The builder checks the release
manifest and input digests, expands each primitive divisor to one blocking
identity and checks the sums and bounds. If a divisor has multiple identities,
it uses the first row. The viewer reads both witness tables and the exact
delay table. The other exponents use [records.js](records.js) and
[the selected arrival examples](arrival-data.js). Run
`python3 -B records.py --check` to compare the non-quartic prefixes with
the public square data and the saved higher-power results.

The browser does not repeat the search for smaller roots. For the band census,
the zero-root cases and the two independent smaller-root checks, see the
[release replay commands](https://github.com/nmicic/quartic-414-search/tree/v1.0.0/p0088#reproduce).
The coverage claim depends on complete source lists and correct search results.

## Cubic windows

The [original cubic verifier](../cubic-counterexample/README.md) covers
the jump over 2,789. [cube_windows.cpp](cube_windows.cpp) reuses its pair
search to check the selected crossings. These windows do not establish
the earliest jump or a complete list.

| Earlier record | Next record | Skipped | First input with the skipped gap |
| ---: | ---: | ---: | ---: |
| 2,677 | 2,679 | 2,678 | 379,754,308,741 |
| 2,788 | 2,790 | 2,789 | 428,753,108,542 |
| 3,180 | 3,183 | 3,181 | greater than 638,291,460,096 |
| 3,180 | 3,183 | 3,182 | 636,688,763,554 |

Run from this directory. The last checks can take several minutes each.

~~~sh
c++ -O3 -std=c++17 -pthread cube_windows.cpp -o /tmp/cube-windows
/tmp/cube-windows --follow 7240 7475 7540 7829 8602
/tmp/cube-windows --before 7240 2677 379505033428
/tmp/cube-windows --before 7540 2788 428664875278
/tmp/cube-windows --before 8602 3180 636500126839
/tmp/cube-windows --before 8602 3181 636500126839
/tmp/cube-windows --after 8602 3181 636500126839
/tmp/cube-windows --after 8605 3181 637232933844
~~~

`--follow` starts with the first possible root of the upper height and
checks whether the preceding height arrived earlier. For a missed height
it also looks for an exact match through that root. `--before` checks
crossings below the given cutoff. `--after` tests an exact gap beyond
a previously checked cutoff. For height 3,181, the two latter windows
end at 4 × (8,602 − 3,181)³ and 4 × (8,605 − 3,181)³. They establish
a lower bound, not a first location.

Icons are from [Lucide](https://lucide.dev/) under the [included license](lucide-LICENSE.txt).
