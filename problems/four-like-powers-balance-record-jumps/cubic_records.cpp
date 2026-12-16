// Emit successive cubic records through height 546. No floating-point roots.
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <utility>
#include <vector>

using Integer = std::int64_t;
using Pair = std::pair<Integer, int>;  // sum of two cubes, larger root

constexpr Integer cube(int x) { return Integer{x} * x * x; }
constexpr int last_root = 1478;
constexpr Integer max_offset = cube(last_root + 1) - cube(last_root) - 1;

struct Sums {
    std::vector<Pair> pairs;
    std::vector<Integer> triples;

    Sums() {
        for (int b = 0; b < last_root; ++b) {
            for (int a = 0; a <= b; ++a) {
                const Integer sum = cube(a) + cube(b);
                pairs.emplace_back(sum, b);
                for (int c = b; sum + cube(c) <= max_offset; ++c)
                    triples.push_back(sum + cube(c));
            }
        }
        std::sort(pairs.begin(), pairs.end());
        std::sort(triples.begin(), triples.end());
        triples.erase(std::unique(triples.begin(), triples.end()), triples.end());
    }

    // Mark all d^3 + u in this window that have a representation a <= b <= c <= k < d.
    // The first unmarked three-cube offset gives a representation with minimax root d.
    Integer first_offset(int d, Integer width) const {
        std::vector<unsigned char> smaller(width + 1, 0);
        const Integer base = cube(d);
        for (int k = d - 1; 4 * cube(k) >= base; --k) {
            const Integer rest = base - cube(k);
            for (int c = k; 3 * cube(c) >= rest; --c) {
                const Integer low = rest - cube(c);
                if (low + width < 0) continue;
                auto it = std::lower_bound(pairs.begin(), pairs.end(), Pair{low, 0});
                for (; it != pairs.end() && it->first <= low + width; ++it) {
                    if (it->second <= c) smaller[it->first - low] = 1;
                }
            }
        }
        for (Integer u : triples) {
            if (u > width) break;
            if (!smaller[u]) return u;
        }
        return -1;
    }
};

int main() {
    const Sums sums;
    int lower = 0;
    int best = 0;
    std::cout << "n,height\n1,0\n";
    for (int d = 2; d <= last_root; ++d) {
        const Integer base = cube(d);
        while (4 * cube(lower) < base) ++lower;
        // For d^3 <= n < (d+1)^3 the largest root cannot exceed d.
        const int bound = d - lower;
        if (bound <= best) continue;
        if (bound > best + 1) {
            std::cerr << "Unresolved interval at root " << d << '\n';
            return 1;  // A larger bound alone does not establish a skipped height.
        }

        // A new record here must have M(n) = d and L(n) = lower.
        const Integer limit = std::min(4 * cube(lower), cube(d + 1) - 1) - base;
        // Try a small prefix first. On failure always extend to the full window.
        Integer width = std::min<Integer>(2048, limit);
        for (;;) {
            const Integer u = sums.first_offset(d, width);
            if (u >= 0) {
                best = bound;
                std::cout << base + u << ',' << best << '\n';
                break;
            }
            if (width == limit) break;
            width = std::min(16 * width, limit);
        }
    }
    if (best != 546) {
        std::cerr << "Expected to reach height 546, got " << best << '\n';
        return 1;
    }
}
