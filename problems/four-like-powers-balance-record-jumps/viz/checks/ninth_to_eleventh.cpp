// Confirm exact first record locations for p = 9, 10, 11.
// Build: c++ -O3 -std=c++17 ninth_to_eleventh.cpp -o check
// Run: ./check > result.txt && diff -u ninth_to_eleventh.txt result.txt
// Peak storage is about 1.5 GiB. The bound is fixed at 16,000.
// Use signed int with at least 31 value bits for the pair indices.
// Requires a compiler with unsigned __int128. No external dependencies.
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <limits>
#include <vector>

using U64 = std::uint64_t;
using U128 = unsigned __int128;
constexpr int limit = 16000;
static_assert(std::numeric_limits<int>::digits >= 31);

// Three base-2^64 limbs suffice since 4 * 16000^11 < 2^156.
// Multiplication, addition and subtraction carry or borrow between
// the unsigned low limb and the two high limbs.
struct Integer {
    U128 high;
    U64 low;
};
bool operator<(Integer a, Integer b) {
    return a.high != b.high ? a.high < b.high : a.low < b.low;
}
bool operator==(Integer a, Integer b) {
    return a.high == b.high && a.low == b.low;
}
Integer times(Integer a, int k) {
    U128 x = U128(a.low) * k;
    return {a.high * k + (x >> 64), U64(x)};
}
Integer minus_value(Integer a, Integer b) { // a >= b
    return {a.high - b.high - (a.low < b.low), a.low - b.low};
}
Integer plus_value(Integer a, Integer b) {
    U64 x = a.low + b.low;
    return {a.high + b.high + (x < a.low), x};
}

// Tenth powers are 0 or 1 modulo 11. If 11 divides d, a four-term
// decomposition of d^10 forces all roots divisible by 11, so divide
// through until d is a unit. Then exactly one root x is a unit, and
// x^10 == d^10 (mod 11^10). Check that all unit residues are distinct.
bool tenth() {
    U64 mod = 1;
    for (int i = 0; i < 10; ++i) mod *= 11;
    std::vector<U64> residues;
    for (int d = 1; d <= limit; ++d) {
        if (d % 11 == 0) continue;
        U64 r = 1;
        for (int i = 0; i < 10; ++i) r = (r*d) % mod;
        residues.push_back(r);
    }
    std::sort(residues.begin(), residues.end());
    return std::adjacent_find(residues.begin(), residues.end()) == residues.end();
}

// For p = 9 or 11, exclude four smaller roots a <= b <= c <= k < d.
// Insert every pair below d incrementally. The modulus only indexes
// the buckets. All accepting comparisons use full integer values.
// This adapts the pair search in the four-like-powers checks/higher.cpp
// to the wider integer range needed for eleventh powers.
struct Pair { std::uint16_t a, b; int next; };
bool check(int p) {
    if (p == 10 && !tenth()) {
        std::cerr << "Tenth-power congruence test inconclusive.\n";
        return false;
    }
    constexpr int modulus = 134217689;
    std::vector<Integer> power(limit+1);
    std::vector<int> residue(limit+1);
    std::vector<int> head;
    std::vector<Pair> pairs;
    if (p != 10) {
        head.assign(modulus, -1);
        pairs.reserve(limit*(limit+1)/2);
    }
    int h = 0, last_root = 1;
    for (int d = 1; d <= limit; ++d) {
        Integer n{0,1};
        U64 r = 1;
        for (int j = 0; j < p; ++j) {
            n = times(n,d);
            r = (r*d) % modulus;
        }
        power[d] = n;
        residue[d] = int(r);
        if (p != 10) {
            int b = d-1;
            for (int a = 0; a <= b; ++a) {
                int i = (residue[a]+residue[b]) % modulus;
                pairs.push_back({std::uint16_t(a),std::uint16_t(b),head[i]});
                head[i] = int(pairs.size())-1;
            }
        }
        // B(d) = d - min{m : 4*m^p >= d^p} grows by zero or one.
        // If B(d-1) = h, a rise occurs exactly when 4*(d-h-1)^p >= d^p.
        // No n < d^p can have a gap greater than h. Once we exclude all
        // smaller representations of d^p, this is its exact record.
        if (times(power[d-h-1],4) < n) continue;
        ++h;
        last_root = d;
        if (p == 10) continue;
        // Four roots at most k must reach d^p. After choosing k,
        // three roots at most c must reach the positive remainder.
        for (int k = d-1; !(times(power[k],4) < n); --k) {
            const Integer rest = minus_value(n,power[k]);
            int c = int(std::upper_bound(power.begin(), power.begin()+k+1, rest)-power.begin())-1;
            for (; !(times(power[c],3) < rest); --c) {
                int i = (residue[d]-residue[k]-residue[c]+2*modulus) % modulus;
                for (int j = head[i]; j >= 0; j = pairs[j].next) {
                    const Pair& q = pairs[j];
                    if (q.b <= c && plus_value(power[q.a],power[q.b]) == minus_value(rest,power[c])) {
                        std::cerr << "Smaller representation at p=" << p << " d=" << d << '\n';
                        return false;
                    }
                }
            }
        }
    }
    std::cout << "p=" << p << " root_limit=" << limit << " last_height=" << h
              << " last_root=" << last_root << " cap=" << last_root-h << " delays=0" << std::endl;
    return bool(std::cout);
}
int main() {
    for (int p : {9, 10, 11}) if (!check(p)) return 1;
}
