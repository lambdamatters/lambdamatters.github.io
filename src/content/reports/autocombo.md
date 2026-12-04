---
reportNumber: "LM-TR-2026-03"
reportType: "Technical Report"
title: "AutoCombo: From Prime-Factor Divisibility to Sparse Multiset Arithmetic for Promotional Bundle Matching"
author: "Raghu Ugare"
authorUrl: "/raghu/"
coAuthors:
  - name: "Vijay Anant"
    url: "/vijay/"
institution: "LambdaMatters"
date: "2026-11"
formattedDate: "November 2026"
disciplines: "Discrete Mathematics · Algorithms"
summary: 'Given a shopping cart and a catalog of promotional bundles, which bundles can the customer actually claim? Assigning a distinct prime to each product turns every cart and bundle into a single integer, and by the fundamental theorem of arithmetic a cart contains a bundle exactly when the bundle''s integer divides the cart''s ($360 \bmod 12 = 0$). The practical refinement is never to build those integers: the prime exponents are just item counts, so divisibility becomes a count comparison and division becomes count subtraction over a sparse map. The result is an exact eligibility test in expected $O(k)$ time, where $k$ is the number of distinct items in the bundle, independent of catalog size.'
ogImage: "/reports/autocombo-og.png"
metricsTitle: "Key Properties"
metrics:
  - num: "Exact"
    label: "Containment Test (Proved)"
  - num: "O(k)"
    label: "Expected Check per Bundle"
  - num: "0"
    label: "Primes or Big Integers Needed"
downloadUrl: "/files/autocombo.pdf"
downloadLabel: "Download Report (PDF)"
repoUrl: "https://github.com/lambdamatters/autocombo"
repoLabel: "Python Implementation & LaTeX Source ↗"
isComingSoon: false
tableData:
  title: "One Algebra, Two Representations"
  caption: "Both representations implement the same free commutative monoid of finite multisets, so every operation gives the same answer. Here k is the number of distinct items in a bundle and u the number of distinct items in the cart."
  headers: ["Operation", "Multiset View", "Prime-Integer Encoding", "Sparse Count Map"]
  rows:
    - ["Represent a cart", "counts sᵢ", "product of primes, one per unit", "{item: count}"]
    - ["Add items", "a + b", "multiply encodings", "add counts"]
    - ["Is a bundle eligible?", "c ⪯ s", "S mod C = 0", "cᵢ ≤ sᵢ for each bundle item"]
    - ["Residual cart", "s − c", "S / C", "subtract counts"]
    - ["Cost of one eligibility check", "", "grows with the bit length of S", "expected O(k)"]
    - ["Cost of a fresh residual cart", "", "big-integer division", "O(u + k)"]
references:
  - "Ugare, R., & Anant, V. (2014). A Fast, Simple Algorithm to Compute the Optimal 'Combo' (AutoCombo, Version 1.0). LambdaMatters."
bibtexId: "bibtex-03"
bibtex: |
  @techreport{ugare2026autocombo,
    title       = {AutoCombo: From Prime-Factor Divisibility to Sparse Multiset Arithmetic for Promotional Bundle Matching},
    author      = {Ugare, Raghu and Anant, Vijay},
    institution = {LambdaMatters},
    number      = {LM-TR-2026-03},
    year        = {2026},
    month       = {November},
    url         = {https://lambdamatters.com/reports/autocombo/},
    note        = {Code: https://github.com/lambdamatters/autocombo}
  }
order: 3
---

### The Bundle-Matching Problem
Retailers, airlines, and other sellers offer discounts on combinations of products: two colas and a tea, a flight with a hotel night. Given a cart and a catalog of such bundles, a system has to answer two different questions. **Eligibility:** does the cart contain the quantities a bundle requires? **Selection:** which compatible set of offers should actually be applied? AutoCombo answers the first exactly and keeps it separate from the second.

A cart is a multiplicity vector $s \in \mathbb{N}_0^n$ over a catalog of $n$ products, and a bundle $c$ is eligible exactly when $c_i \le s_i$ for every product $i$. Treating carts as multisets rather than sets matters: two units of the same drink are two requirements, not one.

### Primes Turn Containment into Divisibility
Assign a distinct prime $q_i$ to each product and encode a multiset as $\operatorname{enc}(x) = \prod_i q_i^{x_i}$, with the empty cart encoded as $1$. By the fundamental theorem of arithmetic, for any multisets $a$ and $b$:

$$
a \preceq b \iff \operatorname{enc}(a) \mid \operatorname{enc}(b)
$$

The encoding is injective, adding items multiplies encodings, and removing a contained bundle is exact division. With cola, tea, and water as $2$, $3$, and $5$, a cart of three colas, two teas, and one water is $S = 2^3 \cdot 3^2 \cdot 5 = 360$. A bundle of two colas and a tea is $12$, and $360 \bmod 12 = 0$, so it is eligible; the cart left over is $360 / 12 = 30$. A bundle of three teas is $27 = 3^3$, which does not divide $360$ (the remainder is $9$), so it is not eligible.

### The Refinement: Store the Exponents, Not the Integer
The integer itself is never needed. The divisibility test only ever inspects each prime's exponent, and those exponents are exactly the item counts. Storing the counts directly in a sparse map gives the same algebra with none of the arithmetic: divisibility becomes "every bundle count is at most the cart count," and division becomes subtraction of counts. The paper proves the three conditions equivalent: $a \preceq b$, $\operatorname{enc}(a) \mid \operatorname{enc}(b)$, and "subtracting each count in $a$ from the matching count in $b$ never goes negative," with the residual map encoding exactly $\operatorname{enc}(b) / \operatorname{enc}(a)$.

In Python this is a `collections.Counter`. The [reference implementation](https://github.com/lambdamatters/autocombo) provides six predicates: `is_contained`, `is_applicable`, `can_apply_n_times`, `are_jointly_applicable`, `remaining_cart`, and `applicable_combos`. Because `Counter` subtraction silently drops nonpositive results, eligibility is always checked before subtracting.

### Eligibility Is Not Selection
Two individually eligible bundles can compete for the same units, so knowing which offers apply does not say which to use. With $x_j$ the number of times bundle $j$ is applied and $d_j$ its discount, choosing offers is an integer program:

$$
\max_{x \in \mathbb{N}_0^m} \sum_{j=1}^{m} d_j x_j \quad \text{subject to} \quad \sum_{j=1}^{m} c_i^{(j)} x_j \le s_i \;\text{ for every product } i
$$

Greedy choice can fail: a bundle using two colas for a discount of $5$ loses to two single-cola bundles worth $3$ each. The prime encoding gives a compact feasibility test for any candidate selection $x$, where $B_j$ is the encoding of bundle $j$:

$$
\prod_{j=1}^{m} B_j^{x_j} \;\Big|\; S
$$

It does not, however, remove the search. Caps, exclusions, and stacking rules add further constraints.

### Complexity, Stated Carefully
Calling integer divisibility "constant-time" is only valid while the encodings fit in a machine word. The encoded cart has bit length $\log_2 \operatorname{enc}(s) = \sum_i s_i \log_2 q_i$, which grows with both catalog size and quantities, so real carts need arbitrary-precision arithmetic whose cost grows with operand size. The sparse representation avoids large integers entirely: one eligibility check takes expected $O(k)$ time, where $k$ is the number of distinct items in that bundle, regardless of how many products the catalog holds. Scanning all $m$ offers is still a catalog-wide cost; a product-to-offer inverted index is a separate optimization.

### Scope and Limitations
AutoCombo solves eligibility exactly; optimal offer selection remains a separate optimization problem. The integer encoding is best read as the algebraic derivation, and the sparse count map as the representation to deploy. Performance against dense vectors, bitsets, and other matching approaches has not yet been benchmarked. The same construction applies to any count-based matching task, such as inventory components, ingredient requirements, or feature bundles.
