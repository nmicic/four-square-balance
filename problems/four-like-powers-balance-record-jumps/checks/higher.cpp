// Check the first candidate offsets for one exponent, p = 4,...,8.
// Requires GCC or Clang with unsigned __int128.
#include <algorithm>
#include <charconv>
#include <cstdint>
#include <iostream>
#include <vector>

using Int = unsigned __int128;
static_assert(sizeof(Int) == 16);  // 4 * 16000^8 < 2^114

struct Pair {
    std::uint16_t a, b;
    int next;
};

bool check(int p, int max_root) {
    const int modulus = max_root < 7000 ? 16777213 : 134217689;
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
                    if (pair.b <= c && powers[pair.a]+powers[pair.b] == rest-powers[c]) {
                        std::cerr << "blocked d=" << d << " u=" << u << " roots "
                                  << pair.a << ' ' << pair.b << ' ' << c << ' ' << k << '\n';
                        return true;
                    }
                }
            }
        }
        return false;
    };

    int h = 0;
    std::cout << "height,d,offset\n0,1,0\n";
    for (int d = 1; d <= max_root; ++d) {
        // Include exactly the pairs with both roots below d.
        int b = d-1;
        for (int a = 0; a <= b; ++a) {
            int r = (residues[a]+residues[b]) % modulus;
            pairs.push_back({std::uint16_t(a), std::uint16_t(b), first[r]});
            first[r] = int(pairs.size())-1;
        }

        // These are all three-power offsets below 3^p for p >= 4.
        if (4*powers[d-h-1] < powers[d]) continue;
        ++h;
        int u = -1;
        const int t = 1 << p;
        for (int v : {0,1,2,3,t,t+1,t+2,2*t,2*t+1,3*t}) {
            if (powers[d]+v > 4*powers[d-h]) break;
            if (!smaller(d,v)) { u = v; break; }
        }
        if (u < 0) {
            std::cerr << "Undecided for p=" << p << " height=" << h << '\n';
            return false;
        }
        std::cout << h << ',' << d << ',' << u << '\n';
        if (h%100 == 0) {
            std::cout.flush();
            std::cerr << "p=" << p << " height=" << h << " d=" << d << '\n';
        }
    }
    std::cout.flush();
    if (!std::cout) return false;
    std::cerr << "DONE p=" << p << " heights=0.." << h << '\n';
    return true;
}

int number(const char* s) {
    const char* end = s+std::char_traits<char>::length(s);
    int x = 0;
    auto r = std::from_chars(s,end,x);
    return r.ec == std::errc{} && r.ptr == end ? x : -1;
}

int main(int argc, char** argv) {
    int p = argc == 3 ? number(argv[1]) : -1;
    int limit = argc == 3 ? number(argv[2]) : -1;
    if (p < 4 || p > 8 || limit < 1 || limit > 16000) {
        std::cerr << "usage: higher EXPONENT(4..8) MAX_ROOT(1..16000)\n";
        return 2;
    }
    return check(p,limit) ? 0 : 1;
}
