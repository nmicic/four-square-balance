// A single first occurrence, not a scan of all preceding record locations.
#include <cstdio>
#include <numeric>
#include <vector>

using Int = unsigned __int128;
constexpr Int fourth(int x) {
    const Int square = Int(x) * x;
    return square * square;
}

constexpr int d = 337820, h = 98945;
constexpr Int n = fourth(d) + 1;

constexpr bool bound_is(int root, int height) {
    int m = root - height;
    return 4*fourth(m-1) < fourth(root) && fourth(root) <= 4*fourth(m);
}

constexpr bool identities() {
    // Divisor and four smaller roots, in the order used in the note.
    constexpr int rows[4][5] = {
        {16891, 412, 10850, 11015, 15160},
        {353, 30, 120, 272, 315},
        {168911, 7320, 32427, 133050, 149500},
        {2501, 1130, 1190, 1432, 2365}
    };
    for (int i = 0; i < 4; ++i) {
        const int base = rows[i][0];
        if (i < 3 && (d+i) % base != 0) return false;
        for (int j = 0; j < i; ++j)
            if (std::gcd(base, rows[j][0]) != 1) return false;
        Int sum = 0;
        for (int j = 1; j <= 4; ++j) {
            const int root = rows[i][j];
            if (root < 0 || root >= base) return false;
            sum += fourth(root);
        }
        if (sum != fourth(base)) return false;
    }
    return true;
}

static_assert(identities());
static_assert(bound_is(d-1,h-1) && bound_is(d,h) && bound_is(d+2,h) && bound_is(d+3,h+1));
static_assert(4*fourth(d-h-1) < n && n <= 4*fourth(d-h));
static_assert(n % 10000 == 1);

// With 0 <= a <= b <= cap, a^4 + b^4 is increasing in each root.
bool has_pair(Int target, int cap) {
    if (target % 16 > 2 || target % 5 > 2 || target > 2*fourth(cap)) return false;
    int a = 0, b = cap;
    while (a <= b) {
        const Int sum = fourth(a) + fourth(b);
        if (sum == target) return true;
        if (sum < target) ++a;
        else --b;
    }
    return false;
}

bool smaller() {
    // Exactly one odd root x and exactly one root not divisible by 5.
    // In both cases the last two roots are 10*a, 10*b.
    std::vector<int> even_units;
    for (int y = 0; y < 1250; y += 2)
        if (fourth(y) % 625 == 1) even_units.push_back(y);

    for (int x = 1; x < d; x += 2) {
        const Int left = n - fourth(x);
        if (x % 5 != 0) {
            // x is both exceptional roots. Let y be the largest of the rest.
            if (left % 10000 != 0) continue;
            for (int y = 0; y < d && fourth(y) <= left; y += 10) {
                if (3*fourth(y) < left) continue;
                if (has_pair((left-fourth(y))/10000, y/10)) return true;
            }
        } else {
            // The even root y not divisible by 5 must satisfy y^4 = 1 mod 625.
            for (int r : even_units)
                for (int y = r; y < d && fourth(y) <= left; y += 1250)
                    if (has_pair((left-fourth(y))/10000, (d-1)/10)) return true;
        }
    }
    return false;
}

int main() {
    if (smaller()) {
        std::fputs("Found a smaller-root representation.\n", stderr);
        return 1;
    }
    std::printf("First occurrence of height %d: %d^4 + 1.\n", h, d);
}
