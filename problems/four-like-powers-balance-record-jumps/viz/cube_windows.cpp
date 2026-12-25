// Search targeted cubic crossings. No assumption about earlier records.
#pragma GCC diagnostic push
#pragma GCC diagnostic ignored "-Wreturn-type"
#define main archived_crossing_check
#include "../cubic-counterexample/verify.cpp"
#undef main
#pragma GCC diagnostic pop
#include <limits>
#include <stdexcept>
#include <string>

constexpr Int none = std::numeric_limits<Int>::max();
int lower(Int n) {
    int m=0;
    while (4*cube(m)<n) ++m;
    return m;
}
int bound(int d) { return d-lower(cube(d)); }

// One pair table for a short batch of nearby roots. Every relevant sorted
// a,b,c,k satisfies a^3+3*b^3 <= cap. No stored b reaches the smallest d.
Lists tables(Int cap, int smallest) {
    if (3*cube(smallest)<=cap) throw std::runtime_error("split the batch");
    Lists pairs;
    for (int b=0; 3*cube(b)<=cap; ++b)
        for (int a=0; a<=b && cube(a)+3*cube(b)<=cap; ++a) {
            Int s=cube(a)+cube(b);
            pairs[s%9].push_back(s);
        }
    for (auto& v:pairs) {
        std::sort(v.begin(),v.end());
        v.erase(std::unique(v.begin(),v.end()),v.end());
    }
    return pairs;
}

std::array<int,3> triple(Int u, int d) {
    for (int a=0; 3*cube(a)<=u; ++a)
        for (int b=a; cube(a)+2*cube(b)<=u; ++b) {
            Int s=u-cube(a)-cube(b);
            int lo=b,hi=d;
            while (lo<hi) {
                int m=(lo+hi)/2;
                if (cube(m)<s) lo=m+1; else hi=m;
            }
            if (lo<d && cube(lo)==s) return {a,b,lo};
        }
    throw std::runtime_error("missing triple");
}

// Smallest n with M(n)=d, gap >= h, in [lo,hi]. Count distinct candidates.
Int inspect(int d,int h,Int lo,Int hi,const Lists& pairs) {
    Int base=cube(d);
    lo=std::max(lo,base);
    hi=std::min(hi,4*cube(d-h));
    if (lo>hi) return none;
    if (hi>=2*base || hi-base>INT32_MAX) throw std::runtime_error("offset too large");
    auto work=jobs(d,d,h,hi+1);
    std::size_t count=0;
    for (auto& job:work) {
        auto& v=job.offsets;
        v.erase(v.begin(),std::lower_bound(v.begin(),v.end(),lo-base));
        count+=v.size();
    }
    std::atomic<std::size_t> next{0};
    auto worker=[&]() {
        for (;;) {
            auto i=next.fetch_add(1);
            if (i>=work.size()) return;
            if (!work[i].offsets.empty()) cover(work[i],pairs);
        }
    };
    std::thread a(worker),b(worker);
    worker(); a.join(); b.join();
    Int first=none;
    std::size_t left=0;
    for (auto& job:work) {
        left+=job.offsets.size();
        if (!job.offsets.empty()) first=std::min(first,base+job.offsets.front());
    }
    std::cout<<"  d="<<d<<" "<<lo<<".."<<hi<<" candidates="<<count<<" survivors="<<left;
    if (first!=none) {
        auto t=triple(first-base,d);
        std::cout<<" first="<<first<<" roots="<<t[0]<<","<<t[1]<<","<<t[2]<<","<<d
                 <<" mod9="<<first%9;
    }
    std::cout<<std::endl;
    return first;
}

// r is the first root for height h+1. If r achieves h+1 at n before
// (r+1)^3, all earlier crossings of h must come from D(h),...,r-1.
void test(int r,const Lists& pairs,bool follow) {
    const int h=bound(r)-1;
    int start=r-1;
    while (bound(start-1)>=h) --start;
    std::cout<<"h="<<h<<" D="<<start<<" r="<<r<<std::endl;
    const Int end=std::min(4*cube(r-h-1),cube(r+1)-1);
    Int n=inspect(r,h+1,cube(r),end,pairs);
    if (n==none) {
        std::cout<<"  inconclusive (no early upper witness)"<<std::endl;
        return;
    }
    Int earlier=none;
    for (int d=start; d<r; ++d)
        earlier=std::min(earlier,inspect(d,h,cube(d),n-1,pairs));
    if (earlier!=none) {
        std::cout<<"  h="<<h<<" record at "<<earlier<<" before "<<n<<std::endl;
        return;
    }
    std::cout<<"  SKIP h="<<h<<" N="<<n<<" gap="<<h+1<<std::endl;
    if (!follow) return;
    // Search only the remaining exact-height windows through root r.
    // The next window begins beyond 4*(r-h)^3, so any hit is first.
    for (int d=start; d<=r; ++d) {
        auto first=inspect(d,h,std::max(n+1,4*cube(d-h-1)+1),4*cube(d-h),pairs);
        if (first!=none) {
            std::cout<<"  T="<<first<<" difference="<<first-n<<std::endl;
            return;
        }
    }
    std::cout<<"  later T not located"<<std::endl;
}

// Search every root up to an exclusive cutoff for the first gap >= h.
void previous_height(int r,int h,Int cutoff,const Lists& pairs) {
    int start=r;
    while (bound(start-1)>=h) --start;
    if (start<r-9 || cutoff>cube(r+1)) throw std::runtime_error("invalid prefix");
    std::cout<<"checking h="<<h<<" before "<<cutoff<<std::endl;
    Int best=none;
    int root=0;
    for (int d=start; cube(d)<std::min(cutoff,best); ++d) {
        Int n=inspect(d,h,cube(d),std::min(cutoff,best)-1,pairs);
        if (n<best) { best=n; root=d; }
    }
    if (best==none) std::cout<<"  no crossing before cutoff"<<std::endl;
    else std::cout<<"  N("<<h<<")="<<best<<" gap="<<root-lower(best)<<std::endl;
}

int main(int argc,char** argv) {
    bool follow=argc>1 && std::string(argv[1])=="--follow";
    // Requires an already verified exclusion of exact h through cutoff.
    if (argc==5 && std::string(argv[1])=="--after") {
        int r=std::stoi(argv[2]),h=std::stoi(argv[3]);
        Int cutoff=std::stoll(argv[4]);
        // A late exact hit can be beyond (r+1)^3. Unlike --before,
        // the search is bounded by the chosen height's L-window.
        if (r<100 || r>15000 || h<1 || h>bound(r) || cutoff<=0 ||
            cutoff>=4*cube(r-h)) return 2;
        int first=h+1;
        while (4*cube(first-h)<=cutoff) ++first;
        if (first<r-9 || first>r) return 2;
        auto pairs=tables(4*cube(r-h),first);
        for (int d=first; d<=r; ++d) {
            auto n=inspect(d,h,std::max(cutoff,4*cube(d-h-1))+1,4*cube(d-h),pairs);
            if (n!=none) {
                std::cout<<"  first exact "<<h<<" after "<<cutoff<<": "<<n<<std::endl;
                return 0;
            }
        }
        std::cout<<"  not reached through d="<<r<<std::endl;
        return 0;
    }
    if (argc==5 && std::string(argv[1])=="--before") {
        int r=std::stoi(argv[2]),h=std::stoi(argv[3]);
        Int cutoff=std::stoll(argv[4]);
        if (r<100 || r>15000 || h<1 || h>bound(r) || cutoff<=0 || cutoff>cube(r+1)) return 2;
        auto pairs=tables(cutoff,r-9);
        previous_height(r,h,cutoff,pairs);
        return 0;
    }
    std::vector<int> roots;
    for (int i=1+int(follow); i<argc; ++i) {
        auto r=std::stoi(argv[i]);
        if (r<100 || r>15000 || bound(r-1)+1!=bound(r))
            throw std::runtime_error("expected first eligible root in [100,15000]");
        roots.push_back(r);
    }
    if (roots.empty()) return 1;
    auto mm=std::minmax_element(roots.begin(),roots.end());
    auto pairs=tables(4*cube(*mm.second-bound(*mm.second)+1),*mm.first-6);
    for (auto r:roots) test(r,pairs,follow);
}
