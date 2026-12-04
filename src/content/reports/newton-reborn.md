---
reportNumber: "LM-TR-2026-01"
reportType: "Technical Report"
title: "Newton Reborn: Discovering the Inverse-Square Law with Generative AI"
author: "Raghu Ugare"
authorUrl: "/raghu/"
institution: "LambdaMatters"
date: "2026-10"
formattedDate: "October 2026"
disciplines: "Mathematics · Machine Learning Optimization"
summary: 'Can a machine rediscover a law of nature from noisy data alone? This pipeline combines machine learning and genetic programming to rediscover Newton''s law of gravitation ($F \propto m_1 m_2 / r^2$) from 20,000 noisy lab measurements, with no functional form assumed. A from-scratch Variational Autoencoder denoises the data; genetic programming and an RNN policy trained with risk-seeking REINFORCE then each independently find expressions algebraically identical to $m_1 m_2 / r^2$ (verified to $R^2 = 1.000$ against the true law). A black-box neural network reaches $R^2 = 0.996$ in-distribution but falls to $R^2 = 0.626$ at $1000\times$ beyond its training range; the discovered law keeps $R^2 \ge 0.98$ in every regime tested, including $R^2 = 0.998$ at $1000\times$.'
ogImage: "/reports/newton-reborn-og.png"
metrics:
  - num: "R² = 1.000"
    label: "Exact Law Recovery"
  - num: "R² = 0.998"
    label: "1000× Extrapolation (vs 0.626 MLP)"
  - num: "-11.4%"
    label: "VAE Denoising Log-MSE"
  - num: "r = -2.000"
    label: "Discovered Distance Exponent"
downloadUrl: "/files/newton-reborn.pdf"
downloadLabel: "Download Report (arXiv-style PDF)"
repoUrl: "https://github.com/raghuugare/newton_reborn"
repoLabel: "Code, Data & LaTeX Sources ↗"
isComingSoon: false
tableData:
  title: "Extrapolation Benchmark: Black-Box Neural Network vs Discovered Symbolic Law"
  caption: "Evaluated across three regimes of increasing distance from the training distribution. Error is the median multiplicative error: ×1.05 means a typical prediction is 5% off. The black-box MLP's error grows from ×1.05 to ×5.92, while the discovered symbolic law stays at ×1.16 in every regime."
  headers: ["Evaluation Regime", "MLP R²", "MLP Median Error", "Symbolic Law R²", "Symbolic Median Error"]
  rows:
    - ["In-range (training distribution)", "0.996", "×1.05", "0.998", "×1.16"]
    - ["10× beyond training range", "0.908", "×1.36", "0.981", "×1.16"]
    - ["1000× beyond training range", "0.626", "×5.92", "0.998", "×1.16"]
references:
  - "Kingma, D. P., & Welling, M. (2014). Auto-Encoding Variational Bayes. International Conference on Learning Representations (ICLR)."
  - "Higgins, I., et al. (2017). beta-VAE: Learning Basic Visual Concepts with a Constrained Variational Framework. International Conference on Learning Representations (ICLR)."
  - "Petersen, B. K., et al. (2021). Deep Symbolic Regression: Recovering Mathematical Expressions from Data via Risk-Seeking Policy Gradients. International Conference on Learning Representations (ICLR)."
  - "Hayes, C. F., et al. (2025). Deep Symbolic Optimization: Reinforcement Learning for Symbolic Mathematics. arXiv:2505.10762."
  - "Udrescu, S.-M., & Tegmark, M. (2020). AI Feynman: A Physics-Inspired Method for Symbolic Regression. Science Advances, 6(16)."
  - "Brunton, S. L., Proctor, J. L., & Kutz, J. N. (2016). Discovering Governing Equations from Data by Sparse Identification of Nonlinear Dynamical Systems (SINDy). PNAS, 113(15)."
bibtexId: "bibtex-01"
bibtex: |
  @techreport{ugare2026newtonreborn,
    title       = {Newton Reborn: Discovering the Inverse-Square Law with Generative AI},
    author      = {Ugare, Raghu},
    institution = {LambdaMatters},
    number      = {LM-TR-2026-01},
    year        = {2026},
    month       = {October},
    url         = {https://lambdamatters.com/reports/newton-reborn/},
    note        = {Code and data: https://github.com/raghuugare/newton_reborn}
  }
order: 2
---

### The 21st-Century Newton Paradox
Imagine Isaac Newton born today before the inverse-square law of gravitation has been written down. Rather than deriving it analytically, he faces a flood of noisy, decentralized force measurements: 20,000 observations from 24 simulated laboratories with heterogeneous noise, spanning almost eight orders of magnitude in force ($10^{-6}$ to $3 \times 10^4$ in normalized units). A two-hidden-layer neural network (64 by 64 units) reaches $R^2 = 0.940$ on held-out in-distribution data, creating the illusion that the problem is solved.

### The Extrapolation Wall: Interpolation vs. Law
High in-distribution accuracy is not evidence of having captured a physical law. Pushed to masses and distances $1000\times$ beyond the training range, the black-box network's $R^2$ falls to $0.626$ and its median prediction is off by a factor of $5.92$. Neural networks are curve-fitters that interpolate within known conditions; nothing in their structure encodes the scale invariance of a physical law.

### The VAE Information Bottleneck as an Unsupervised Denoiser
Raw measurement noise drowns symbolic search algorithms, causing genetic trees to bloat and overfit. Because gravitational force lies on a 3-dimensional manifold inside the 4D feature space $(\log m_1, \log m_2, \log r, \log F)$, a $\beta$-VAE ($\beta = 0.4$) with a 3-dimensional latent space, implemented from scratch in NumPy with hand-derived backpropagation, must spend its limited capacity encoding the shared physical signal while discarding idiosyncratic laboratory noise. Without ever seeing the hidden ground truth, it reduces log-space MSE from $1.192$ to $1.056$ ($11.4\%$), and its latent space organizes itself around $\log(m_1 m_2)$ and $\log r$ unsupervised.

### Three Independent Routes to the Law
Three discovery procedures run on both the raw and the VAE-denoised data:

1. **Sparse power-law regression (Lasso):** In log space, the distance exponent is recovered as exactly $-2.000$ from VAE-denoised data, versus $-2.158$ from the raw noisy data.
2. **Genetic Programming (GP):** An unconstrained evolutionary search over expression trees built from $\{+, -, \times, \div, \text{square}, \sqrt{\cdot}\}$, with no power-law assumption, converges on the VAE-denoised data within 15 generations to:
$$
m_1 / (r / (m_2 / r)) \equiv \frac{m_1 m_2}{r^2}
$$
3. **Generative RNN Policy (risk-seeking REINFORCE):** An autoregressive recurrent network that emits prefix-notation expression tokens, in the style of Deep Symbolic Regression (Petersen et al., 2021), independently discovers algebraically identical forms from both the raw and the VAE-denoised data (verified numerically to $R^2 = 1.000$ against the hidden ground truth).

Everything (the VAE, the GP search, and the RNN policy including backpropagation through time) is implemented from scratch in NumPy, with no PyTorch, TensorFlow, JAX, or gplearn.

### Update: Bootstrapping the RNN with Genetic Programming
Hayes et al. (2025) showed that an RNN policy and genetic programming are complementary: seeding a GP population with the RNN's own samples, evolving it for a few generations, and training the RNN to imitate GP's best finds raised average recovery on their benchmarks from $83.6\%$ (risk-seeking policy gradient alone) to $91.4\%$. Restricting the GP grammar to the RNN's 9-token vocabulary so trees and token sequences are interchangeable, the hybrid recovers the exact law from raw data in 5 outer iterations, versus 150 for the standalone RNN policy.

### Scale Invariance Across Regimes
The discovered closed-form law keeps $R^2 \ge 0.98$ in every regime tested and $R^2 = 0.998$ at $1000\times$ extrapolation, with a constant median error of $\times 1.16$. A correctly structured symbolic formula does not care how far its inputs are from the training data, which is the property a fitted neural network lacks.

### Scope and Limitations
The pipeline recovers the scalar force magnitude, not the full vector field, and works in normalized units ($G = 1$); recovering $G$ in physical units needs one real calibration measurement. The GP and RNN searches are small-scale, and all results are on synthetic data with a known ground truth rather than real experimental noise.
