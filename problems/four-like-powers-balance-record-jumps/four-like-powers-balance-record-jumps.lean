import Mathlib.Data.Nat.Notation

/-!
# Record heights for sums of four like powers

Nenad Micic's power-balance sequence for a fixed exponent lists the positive
inputs at which the minimum possible largest root sets a new record for its
excess over the integer lower bound. The proposed question asks whether
consecutive record heights differ by one for every exponent at least four.

Source: "Record heights for sums of four like powers", README.md in this directory.
This is the statement only. The proof is left open.
-/

namespace OMA.S_four_like_powers_balance_record_jumps

/-- Some sorted representation of n by four nonnegative p-th powers has largest root d. -/
def HasLargestRoot (p n d : ℕ) : Prop :=
  ∃ a b c : ℕ, a ≤ b ∧ b ≤ c ∧ c ≤ d ∧ a ^ p + b ^ p + c ^ p + d ^ p = n

/-- The gap is the minimum largest root minus the least l satisfying n ≤ 4 * l ^ p.
Only positive representable n have a gap. -/
def HasGap (p n h : ℕ) : Prop :=
  0 < n ∧ ∃ d l : ℕ,
    HasLargestRoot p n d ∧ (∀ e : ℕ, HasLargestRoot p n e → d ≤ e) ∧
    n ≤ 4 * l ^ p ∧ (∀ t : ℕ, n ≤ 4 * t ^ p → l ≤ t) ∧
    h = d - l

/-- At n the gap has height h and exceeds every earlier defined gap for the same p. -/
def RecordAt (p n h : ℕ) : Prop :=
  HasGap p n h ∧ ∀ m k : ℕ, m < n → HasGap p m k → k < h

/-- For each exponent from four on, consecutive strict records gain exactly one in height. -/
theorem main :
    ∀ p : ℕ, 4 ≤ p → ∀ r s u v : ℕ, RecordAt p r u → RecordAt p s v → r < s →
      (∀ t h : ℕ, r < t → t < s → ¬ RecordAt p t h) →
      v = u + 1 := by
  sorry

end OMA.S_four_like_powers_balance_record_jumps
