// Exact first-location certificates for four fourth powers, d <= 65535.
#include <algorithm>
#include <array>
#include <charconv>
#include <chrono>
#include <cstdint>
#include <iostream>
#include <vector>

using U = std::uint64_t;
using Wide = unsigned __int128;
using Roots = std::array<int, 4>;
constexpr U fourth(U x) { return x*x*x*x; }
constexpr int mod = 625;

struct Pair {
    std::uint16_t a, b;
    int next;
};

class Search {
    std::vector<U> powers;
    std::array<std::vector<int>, mod> residues;
    std::vector<Pair> pairs;
    std::vector<int> head;

    std::size_t bucket(U v) const {
        v ^= v >> 30;
        v *= 0xbf58476d1ce4e5b9ULL;
        return (v ^ (v >> 27)) & (head.size()-1);
    }

    bool pair(U n, int cap, int& a, int& b) const {
        if (n%16 > 2 || n%5 > 2) return false;
        for (int i = head[bucket(n)]; i >= 0; i = pairs[i].next) {
            const auto& q = pairs[i];
            if (q.b <= cap && powers[q.a]+powers[q.b] == n) {
                a = q.a;
                b = q.b;
                return true;
            }
        }
        return false;
    }

    // One root is a unit mod 5. All three other roots are multiples of 5.
    bool one_unit(int d, U n, Roots& out) const {
        for (int r : residues[n%mod]) {
            for (int x = r; x < d; x += mod) {
                const U rest = (n-powers[x])/mod;
                if (rest%16 > 3 || rest%5 > 3) continue;
                int cap = (d-1)/5;
                auto end = std::upper_bound(powers.begin(),powers.begin()+cap+1,rest);
                for (int z = int(end-powers.begin())-1; z >= 0 && 3*powers[z] >= rest; --z) {
                    int a, b;
                    if (pair(rest-powers[z],z,a,b)) {
                        out = {x,5*z,5*a,5*b};
                        return true;
                    }
                }
            }
        }
        return false;
    }

    // Targets congruent to 2 mod 5 need two unit roots x <= y.
    bool two_units(int d, U n, Roots& out) const {
        for (int x = 1; x < d && powers[x] <= n/2; ++x) {
            if (x%5 == 0) continue;
            const U rest = n-powers[x];
            for (int r : residues[rest%mod]) {
                int start = x+(r+mod-x%mod)%mod;
                for (int y = start; y < d && powers[y] <= rest; y += mod) {
                    int a, b;
                    if (pair((rest-powers[y])/mod,(d-1)/5,a,b)) {
                        out = {x,y,5*a,5*b};
                        return true;
                    }
                }
            }
        }
        return false;
    }

    // Rare fallback. Partition (a,b) by a mod stride to bound peak storage.
    // For a <= b <= y <= x we need a^4+b^4 <= n/2 and b^4 <= n/3.
    bool general(int d, U n, Roots& out) const {
        struct Entry { int a, b, next; };
        std::vector<int> index(head.size());
        std::vector<Entry> part;
        const int stride = 1 + int(U(d)*d/60000000);
        for (int r = 0; r < stride; ++r) {
            std::fill(index.begin(),index.end(),-1);
            part.clear();
            for (int b = 0; b < d && powers[b] <= n/3; ++b) {
                for (int a = r; a <= b && powers[a] <= n/2-powers[b]; a += stride) {
                    int& j = index[bucket(powers[a]+powers[b])];
                    part.push_back({a,b,j});
                    j = int(part.size())-1;
                }
            }
            for (int x = d-1; x >= 0 && Wide(4)*powers[x] >= n; --x) {
                const U rest = n-powers[x];
                int y = int(std::upper_bound(powers.begin(),powers.begin()+x+1,rest)-powers.begin())-1;
                for (; y >= 0 && Wide(3)*powers[y] >= rest; --y) {
                    U target = rest-powers[y];
                    if (target%16 > 2 || target%5 > 2) continue;
                    for (int j = index[bucket(target)]; j >= 0; j = part[j].next) {
                        const auto& q = part[j];
                        if (q.b <= y && powers[q.a]+powers[q.b] == target) {
                            out = {q.a,q.b,y,x};
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

public:
    explicit Search(int limit) : powers(limit+1) {
        for (int i = 0; i <= limit; ++i) powers[i] = fourth(i);
        for (int i = 1; i < mod; ++i)
            if (i%5) residues[fourth(i)%mod].push_back(i);
        int m = (limit-1)/5;
        int count = (m+1)*(m+2)/2;
        std::size_t size = 1;
        while (size < std::size_t(count)) size *= 2;
        head.assign(size,-1);
        pairs.reserve(count);
        for (int b = 0; b <= m; ++b) {
            for (int a = 0; a <= b; ++a) {
                int& index = head[bucket(powers[a]+powers[b])];
                pairs.push_back({std::uint16_t(a),std::uint16_t(b),index});
                index = int(pairs.size())-1;
            }
        }
    }

    bool smaller(int d, int u, Roots& out) const {
        int scale = 1;
        // A sum of four fourth powers divisible by 16 (resp. 5) forces
        // every root to be divisible by 2 (resp. 5). Only reduce pure d^4.
        if (u == 0) {
            for (int f : {2,5})
                while (d%f == 0) { d /= f; scale *= f; }
        }
        U n = powers[d]+u;
        bool found = n%5 == 1 ? one_unit(d,n,out)
                   : n%5 == 2 ? two_units(d,n,out) : general(d,n,out);
        if (!found) return false;
        for (int& x : out) x *= scale;
        std::sort(out.begin(),out.end());
        return true;
    }
};

int main(int argc, char** argv) {
    int limit = 0;
    if (argc == 2) {
        const char* end = argv[1]+std::char_traits<char>::length(argv[1]);
        auto rc = std::from_chars(argv[1],end,limit);
        if (rc.ptr != end || rc.ec != std::errc{}) limit = 0;
    }
    if (limit < 1 || limit > 65535) {
        std::cerr << "usage: quartic MAX_ROOT (1..65535)\n";
        return 2;
    }
    using Clock = std::chrono::steady_clock;
    const auto start = Clock::now();
    Search search(limit);
    std::vector<int> offsets;
    for (int a = 0; a <= 4; ++a)
        for (int b = 0; b <= a; ++b)
            for (int c = 0; c <= b; ++c) {
                int u = int(fourth(a)+fourth(b)+fourth(c));
                if (u < 625) offsets.push_back(u);
            }
    std::sort(offsets.begin(),offsets.end());
    offsets.erase(std::unique(offsets.begin(),offsets.end()),offsets.end());
    int h = 0, l = 0, delayed = 0;
    std::cout << "height,d,offset,n\n0,1,0,1\n";
    for (int d = 1; d <= limit; ++d) {
        while (Wide(4)*fourth(l) < fourth(d)) ++l;
        if (d-l == h) continue;
        if (d-l != h+1) return 3;
        Roots roots{};
        int winner = -1;
        for (int u : offsets) {
            if (Wide(4)*fourth(l) < fourth(d)+u || U(u) >= fourth(d)) break;
            if (!search.smaller(d,u,roots)) {
                winner = u;
                break;
            }
            Wide sum = 0;
            for (int x : roots) sum += fourth(x);
            if (roots.back() >= d || sum != fourth(d)+u) return 4;
            std::cerr << "blocked h=" << h+1 << " d=" << d << " u=" << u << " roots";
            for (int x : roots) std::cerr << ' ' << x;
            std::cerr << '\n';
        }
        if (winner < 0) {
            std::cerr << "UNRESOLVED height=" << h+1 << " d=" << d << '\n';
            return 5;
        }
        if (winner) ++delayed;
        ++h;
        std::cout << h << ',' << d << ',' << winner << ',' << fourth(d)+winner;
        std::cout << '\n';
        if (h%500 == 0) {
            std::cout.flush();
            std::cerr << "height=" << h << " d=" << d << " delayed=" << delayed << '\n';
        }
    }
    std::cout.flush();
    if (!std::cout) return 6;
    std::cerr << "DONE p=4 heights=0.." << h << " delayed=" << delayed
              << " seconds=" << std::chrono::duration<double>(Clock::now()-start).count() << '\n';
}
