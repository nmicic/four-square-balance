// Separate finite test for the remaining question, p = 4,...,8.
// Requires GCC or Clang with unsigned __int128.
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <vector>

using Int = unsigned __int128;
constexpr int max_root = 4000, last_height = 546;
constexpr int modulus = 16777213;
static_assert(sizeof(Int) == 16);  // 4 * 4000^8 < 2^98

struct Pair {
    std::uint16_t a, b;
    int next;
};

bool check(int p) {
    std::vector<Int> powers(max_root+1);
    std::vector<int> residues(max_root+1);
    for (int d = 1; d <= max_root; ++d) {
        Int x = 1;
        for (int i = 0; i < p; ++i) x *= d;
        powers[d] = x;
        residues[d] = int(x % modulus);
    }

    // Buckets only accelerate lookup. All comparisons use exact powers.
    std::vector<int> first(modulus, -1);
    std::vector<Pair> pairs;
    pairs.reserve(max_root*(max_root+1)/2);
    auto smaller = [&](int d, int u) {
        Int n = powers[d] + u;
        for (int k = d-1; 4*powers[k] >= n; --k) {
            Int rest = n - powers[k];
            auto end = std::upper_bound(powers.begin(), powers.begin()+k+1, rest);
            for (int c = int(end-powers.begin())-1; 3*powers[c] >= rest; --c) {
                int r = (residues[d]+u-residues[k]-residues[c]+2*modulus) % modulus;
                for (int j = first[r]; j >= 0; j = pairs[j].next) {
                    const Pair& pair = pairs[j];
                    if (pair.b <= c && powers[pair.a]+powers[pair.b] == rest-powers[c])
                        return true;
                }
            }
        }
        return false;
    };

    int h = 0;
    for (int d = 1; d <= max_root; ++d) {
        // Include exactly the pairs with both roots below d.
        int b = d-1;
        for (int a = 0; a <= b; ++a) {
            int r = (residues[a]+residues[b]) % modulus;
            pairs.push_back({std::uint16_t(a), std::uint16_t(b), first[r]});
            first[r] = int(pairs.size())-1;
        }

        // At the first root allowing height h+1, try d^p and d^p+1.
        if (4*powers[d-h-1] < powers[d]) continue;
        ++h;
        int u = smaller(d, 0) ? 1 : 0;
        if (powers[d]+u > 4*powers[d-h] || (u == 1 && smaller(d, 1))) {
            std::cerr << "Undecided for p=" << p << " height=" << h << '\n';
            return false;
        }
        if (u) std::cout << "p=" << p << " height=" << h << " at " << d << "^" << p << "+1\n";
        if (h == last_height) {
            std::cout << "p=" << p << " verified record heights 0 through " << h << '\n';
            return true;
        }
    }
    return false;
}

int main() {
    for (int p = 4; p <= 8; ++p)
        if (!check(p)) return 1;
}
