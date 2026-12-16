// A skipped record height for sums of four nonnegative cubes.
// Build with c++ -O3 -std=c++17 -pthread verify.cpp -o verify
#include <algorithm>
#include <array>
#include <atomic>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <thread>
#include <utility>
#include <vector>

using Int = std::int64_t;
constexpr Int cube(Int x) { return x*x*x; }
constexpr Int A = cube(7537) + cube(112) + cube(349) + cube(412);
constexpr Int B = cube(7540) + cube(43) + cube(43) + cube(154);
static_assert(A == 428263451158LL && B == 428664875278LL);
static_assert(4*cube(4748) < cube(7537) && A <= 4*cube(4749));
static_assert(4*cube(4749) < cube(7540) && B <= 4*cube(4750));
// The upper bounds d-L(d^3) below the two search ranges are 2787 and 2788.
static_assert(4*cube(4746) < cube(7534) && cube(7534) <= 4*cube(4747));
static_assert(A < cube(7538) && B < cube(7541));
static_assert(3*cube(7535) > B);

// Both inputs are 4 mod 9. Every cube is 0, 1 or -1 mod 9,
// so all four roots must be 1 mod 3. Test every smaller-root
// representation by splitting into two pairs; repetitions are allowed.
bool minimal(Int n, int d) {
    if (n % 9 != 4) return false;
    std::vector<Int> sums;
    for (int b = 1; b < d; b += 3)
        for (int a = 1; a <= b; a += 3)
            sums.push_back(cube(a) + cube(b));
    std::sort(sums.begin(), sums.end());
    int i = 0, j = int(sums.size()) - 1;
    while (i <= j) {
        Int s = sums[i] + sums[j];
        if (s == n) return false;
        if (s < n) ++i;
        else --j;
    }
    return true;
}

// Store sums for the two smallest roots of a sorted quadruple of total <= B.
// The largest of those two is < 7535. Grouping by residue lets the search
// drop entire classes as soon as every candidate in one class is covered.
using Lists = std::array<std::vector<Int>, 9>;
Lists make_pairs() {
    Lists pairs;
    for (int b = 0; 3*cube(b) <= B; ++b) {
        for (int a = 0; a <= b && cube(a) + 3*cube(b) <= B; ++a) {
            Int s = cube(a) + cube(b);
            pairs[s % 9].push_back(s);
        }
    }
    for (auto& v : pairs) {
        std::sort(v.begin(), v.end());
        v.erase(std::unique(v.begin(), v.end()), v.end());
    }
    return pairs;
}

struct Job {
    int d, residue, limit;
    std::vector<int> offsets;
    std::size_t count = 0;
};

// One job per largest root and total residue. For each distinct u = x^3+y^3+z^3
// in the required interval, seek a representation of d^3+u with all roots < d.
std::vector<Job> jobs(int first, int last, int height, Int before) {
    std::vector<Job> work;
    for (int d = first; d <= last; ++d) {
        int limit = int(std::min(before-1, 4*cube(d-height)) - cube(d));
        std::array<std::vector<int>, 9> offsets;
        for (int x = 0; 3*cube(x) <= limit; ++x)
            for (int y = x; cube(x)+2*cube(y) <= limit; ++y)
                for (int z = y; cube(x)+cube(y)+cube(z) <= limit; ++z) {
                    int u = int(cube(x)+cube(y)+cube(z));
                    offsets[(cube(d)+u)%9].push_back(u);
                }
        for (int r = 0; r < 9; ++r) {
            auto& v = offsets[r];
            if (v.empty()) continue;
            std::sort(v.begin(), v.end());
            v.erase(std::unique(v.begin(), v.end()), v.end());
            std::size_t count = v.size();
            work.push_back({d, r, limit, std::move(v), count});
        }
    }
    return work;
}

void cover(Job& job, const Lists& pairs) {
    const int d = job.d;
    const Int base = cube(d);
    auto& left = job.offsets;
    // In a fixed job all offsets have the same residue mod 9. Thus u/9
    // indexes them injectively. One byte records eight such indices.
    std::vector<unsigned char> seen(job.limit / 72 + 1);
    auto covered = [&](int u) { return (seen[u/72] >> ((u/9)%8)) & 1; };
    for (int k = d-1; 4*cube(k) >= base; --k) {
        const Int rest = base - cube(k);
        for (int c = k; 3*cube(c) >= rest; --c) {
            const Int lo = rest - cube(c), hi = lo + job.limit;
            if (hi < 0) continue;
            int r = int((job.residue + 9 - (cube(k)+cube(c))%9) % 9);
            const auto& v = pairs[r];
            auto it = std::lower_bound(v.begin(), v.end(), lo);
            // Each hit has an actual pair of roots a,b < d. Even if b > c
            // this still gives four roots < d after sorting.
            for (; it != v.end() && *it <= hi; ++it) {
                int u = int(*it - lo);
                seen[u/72] |= static_cast<unsigned char>(1u << ((u/9)%8));
            }
        }
        if (k % 64 == 0) {
            left.erase(std::remove_if(left.begin(), left.end(), covered), left.end());
            if (left.empty()) return;
        }
    }
    left.erase(std::remove_if(left.begin(), left.end(), covered), left.end());
}

bool exclude(const Lists& pairs, int first, int height, Int before,
             const std::array<std::size_t, 3>& expected) {
    auto work = jobs(first, first+2, height, before);
    // Distribute independent residue classes across three threads.
    std::atomic<std::size_t> next{0};
    auto worker = [&]() {
        for (;;) {
            auto i = next.fetch_add(1);
            if (i >= work.size()) return;
            cover(work[i], pairs);
        }
    };
    std::thread t1(worker), t2(worker);
    worker();
    t1.join();
    t2.join();
    for (int d = first; d <= first+2; ++d) {
        std::size_t total = 0;
        for (const auto& job : work) {
            if (job.d != d) continue;
            if (!job.offsets.empty()) {
                std::cerr << "Uncovered at d=" << d << ", u=" << job.offsets.front() << '\n';
                return false;
            }
            total += job.count;
        }
        if (total != expected[d-first]) {
            std::cerr << "Unexpected candidate count at d=" << d << '\n';
            return false;
        }
        std::cout << "d=" << d << " covered all " << total << " distinct offsets.\n";
    }
    return true;
}

int main() {
    if (!minimal(A, 7537) || !minimal(B, 7540)) {
        std::cerr << "A witness failed the minimum test.\n";
        return 1;
    }
    std::cout << A << " has gap 2788 and " << B << " has gap 2790.\n";
    const auto pairs = make_pairs();
    if (!exclude(pairs, 7535, 2788, A, {6823403, 16941522, 11573103})) return 1;
    if (!exclude(pairs, 7538, 2789, B, {9845277, 17680067, 401186})) return 1;
    std::cout << "Verified consecutive record heights 2788 and 2790.\n";
}
