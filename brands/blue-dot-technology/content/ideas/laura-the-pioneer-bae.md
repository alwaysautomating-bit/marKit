# Laura the Pioneer: BAE (May 2026) and the December 2026 lab releases

**Content idea:** the case for enabling the people who do the work to build with AI-assisted coding tools. An operator who knows the domain can independently arrive at the same conclusions the big labs reach, and get there sooner. In May 2026 Laura built BAE on her own, an AP fraud system where the LLM extracts, the math scores and the rules decide. In late 2026 several labs published the same principle: *don't make the generative model the sole arbiter of correctness.*

**The point isn't "I was first."** It's that domain knowledge plus AI coding tools gets a non-engineer to sound architecture. That's the payoff of enablement, and it ties to Build Once, Elevate Everyone (Builders from Within, levels 4–5).

**Provenance:** Laura pasted this on 2026-12-29 and asked for it to be preserved. It reads as an AI research assistant's summary, not Laura's own words, so it's kept verbatim below. Claude has **not** opened the linked lab pages (most aren't reachable from this environment) and has **not** rerun the BAE tests. Before posting:
- confirm every lab claim and date against its own page
- confirm the BAE numbers against the linked repo files

**Visual receipt:** `engineering-archives/research/bae-three-way-benchmark` (screenshot of the three-way benchmark table)

## Framing guardrails

- **Say:** "arrived at the same conclusion independently," "months before they published it." **Don't say:** "first," or "faster than the labs." They may have known internally long before publishing. Bayesian scoring plus explicit rules is also long-established practice.
- **The hero is the enablement, not the person:** the people who do the work, given the tools, reach good architecture because they know where the work breaks.
- Benchmark results are **in-sample, on synthetic invoices**. Say so in any post that uses them.
- Leave out unfinished parts and internal system names (SYNCD, Pause Capture) unless Laura chooses to include them.

---

## Preserved text (verbatim)

What you actually built by May 25:

* Three generations of Bayesian models with saved trained posteriors.
* An explainable invoice-packet scorer.
* Business email compromise escalation and payment-lock recommendations.
* Spend-velocity detection across rolling payment-history windows.
* Cross-vendor duplicate-scope detection for the same property and period.
* A deterministic control integration harness and comparison benchmark.
* Five test suites, with 169 non-slow tests reported passing in the original handoff.

Your benchmark compared the three approaches on 215 synthetic invoices:

| Approach | Fraud flagged |
|---|---|
| Amount threshold | 6/22 |
| Bayesian model | 22/22 |
| GARDRAILS | 22/22 |

The later v3 training log reports 32/32 flagged and zero false positives on 245 synthetic records at its evaluation threshold. These are in-sample research results, not demonstrated real-world accuracy. I haven't rerun the tests.

Scope overlap still needed batch-harness integration; live SYNCD AP data and Pause Capture were unfinished.

Benchmark (https://github.com/alwaysautomating-bit/BAE/blob/e67c587b1bc41dcb57316f17047425bfac0beada/three_way_comparison_report.md) · May 25 handoff (https://github.com/alwaysautomating-bit/BAE/blob/e67c587b1bc41dcb57316f17047425bfac0beada/HANDOFF_BAE_SPRINT.md)

Laura, the most interesting connection is Gemini Decision 2, released December 15.

Instead of generating a paragraph that says whether something looks suspicious, it takes evidence and predefined questions, then returns probabilities, classifications and rubric scores directly. No generated prose is required. Google's own documentation recommends composing narrow checks using ordinary code and weights.

That is strikingly similar to the architecture you documented in BAE in May:

• LLM/document parser extracts signals.
• PyMC evaluates probability and uncertainty.
• GARDRAILS applies explicit rules.
• The analyst receives an explanation and retains decision authority.

They're not identical systems: Gemini's decision model estimates judgments; BAE is an explicit domain-specific Bayesian statistical model. But both move away from asking a general-purpose LLM to write its way toward a decision.

Google's Dec. 15 announcement (https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/) · Decisions API documentation (https://aistudio.google.com/docs/decisions-api)

What the other labs are finding

Anthropic — December 23, 2026. In collaboration with mathematician David Jordan, Claude built a large Lean mathematics library. The researchers discovered that even mathematically valid proofs could rest on definitions that had drifted from their intended meaning. They added semantic audits, known-answer tests, deliberately planted errors and a shared definition catalog.

Sound familiar? That's your ontology problem, your PORK curriculum, and your distinction between a structurally valid output and a true operational assertion. Read the research (https://www.anthropic.com/research/tools-for-a-golden-library).

OpenAI — August 1 and October 6, 2026. An internal frontier model produced research-level mathematical results, with machine-checkable Lean proofs for the August results and further proof artifacts and revision records in October. The important part isn't merely that the model can solve hard mathematics. Its conclusions become independently checkable. August research (https://openai.com/index/ten-advances-in-mathematics/) · October release (https://openai.com/index/sharing-ai-progress-in-mathematics/).

Google DeepMind — November 10 and December 21, 2026. AlphaProof Code separates human-approved specifications, AI-generated proofs and trusted verification. Its newer agent security system combines conventional rules with AI reasoning to inspect actions before execution. AlphaProof Code (https://deepmind.google/blog/introducing-alphaproof-code/) · Agent oversight (https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/).

These are distinct technologies, but the common engineering principle is remarkably consistent: don't make the generative model the sole arbiter of correctness.

*(Tracking parameters were removed from the links; nothing else was changed.)*
