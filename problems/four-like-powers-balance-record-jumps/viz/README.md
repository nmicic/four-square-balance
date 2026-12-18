# Four like powers · Record jumps

Open [index.html](index.html) in a modern browser. Keep the files together.
All plots and calculations work offline. The source links need an internet connection.

Start with **How it works** to see how four squares make 11. Then try these examples.

- **Record jumps** shows why a gap of 5 arrives too late to set a record for squares. Choose cubes to see a jump from 2,788 to 2,790.
- **Blocked powers** shows three fourth powers that can each be replaced by four smaller ones. Select any equation to check it, then see why adding 1 to the first power gives a record.
- **Root shapes** starts with **Proportions**. Switch to **4D projections** to see the same four roots from four angles, each omitting one coordinate.
- **Evidence** gives the ranges checked for powers 2 through 8. Choose **Show work** for a calculation or **Sources and code** for the public references.

## What the viewer covers

The numerical results follow the [version 1.0.0 research note](https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps).
See the [current research note](https://github.com/nmicic/four-square-balance/tree/main/problems/four-like-powers-balance-record-jumps) for updates.

The square examples use the [input table](https://github.com/nmicic/four-square-balance/blob/v1.0.0/data/gap_table_1_20000.csv)
and [record decompositions](https://github.com/nmicic/four-square-balance/blob/v1.0.0/data/record_decompositions_verified.txt).
The [cubic verification](https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps/cubic-counterexample)
establishes that the two displayed cubic records are consecutive.

For powers 4 through 8, the viewer reconstructs the first sum at each height
from the first possible largest root and the required addition. The
[verification programs and checksums](https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps/checks)
describe how to reproduce these tables. For fourth powers the complete table
ends at height 19,194. A [separate check](https://github.com/nmicic/four-square-balance/tree/v1.0.0/problems/four-like-powers-balance-record-jumps/checks#height-98945)
establishes the first sum at height 98,945 alone. The larger search described
in the note establishes coverage without locating every first sum.

The browser computes the first 512 distinct positive sums for each root plot.
It uses integer arithmetic to compare powers and rounds coordinates for display.

Icons are from [Lucide](https://lucide.dev/) under the [included license](lucide-LICENSE.txt).
