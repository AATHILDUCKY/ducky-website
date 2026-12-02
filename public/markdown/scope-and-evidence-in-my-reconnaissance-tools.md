# Scope and Evidence in My Reconnaissance Tools

Reconnaissance produces leads. Turning those leads into a useful security finding takes context, reproducible behavior, and evidence. A discovered URL is not automatically a vulnerability, and a string that resembles a secret may be a placeholder or a public identifier.

This note follows three of my public projects: [ReconForge](https://github.com/AATHILDUCKY/github-osint-tool), [ducky-endpoints](https://github.com/AATHILDUCKY/find-all-available-endpoints), and [Recon Pipeline](https://github.com/AATHILDUCKY/recon-pipeline). It describes their published implementations and design choices, rather than presenting a benchmark or an assessment of a live target.

## Start with the boundary

An asset discovery tool needs a clear answer to “does this host belong in this scan?” Substring matching is insufficient: a hostname can contain an organization’s name while belonging to a different domain.

In ducky-endpoints, the [scope implementation](https://github.com/AATHILDUCKY/find-all-available-endpoints/blob/main/internal/urlutil/scope.go) parses the target and uses public-suffix-aware domain handling. Its crawler and URL processing use that scope to decide what belongs in the inventory. The repository includes [scope tests](https://github.com/AATHILDUCKY/find-all-available-endpoints/blob/main/internal/urlutil/scope_test.go) for inspecting the boundary behavior.

Recon Pipeline also checks hosts and URLs against the configured domain. Its [scoped redirect handler](https://github.com/AATHILDUCKY/recon-pipeline/blob/main/recon_pipeline.py) rejects redirects that leave that boundary. Scope belongs in the processing path, rather than only in the initial input check.

## Preserve where a result came from

The same URL can arrive from an archive, a crawler, or a JavaScript reference. Deduplication makes the inventory easier to use, but dropping the sources makes later investigation harder.

ducky-endpoints normalizes discovered URLs and combines their source provenance. Its optional reports include classified endpoints, JavaScript files, source-map candidates, and JSONL records. The [result model](https://github.com/AATHILDUCKY/find-all-available-endpoints/blob/main/internal/model/result.go) and [report writer](https://github.com/AATHILDUCKY/find-all-available-endpoints/blob/main/internal/report/write.go) make those decisions inspectable.

A useful next question is whether an asset is still reachable, what it exposes, and whether that exposure matters in the application’s actual context. Discovery alone cannot answer all three.

## Keep context without spreading secrets

A secret-discovery result is more useful when it points to a file, line, and commit. It is also more sensitive when it includes a real credential.

ReconForge’s [Git history scanner](https://github.com/AATHILDUCKY/github-osint-tool/blob/main/internal/gitscan/gitscan.go) associates matches with source context and commit information. Its rules apply pattern matching, entropy checks, and validation to reduce some forms of noise. The project retains redacted context rather than treating raw secrets as ordinary report text.

Recon Pipeline’s exposure scanning also fingerprints and redacts evidence before storing it. Its documentation distinguishes these matches from confirmed findings. Entropy and provider-shaped patterns are useful filters, but they are not proof that a credential is active or that it grants access.

## Leave room for manual review

For each lead, the review questions remain:

- Does the evidence belong to the authorized scope?
- Can the behavior be reproduced without unnecessary access or state changes?
- Is the value genuinely sensitive in this context?
- What is the actual impact, and what evidence supports that conclusion?
- What change addresses the cause, and how can the fix be retested?

These projects help organize the work. They do not replace the judgment needed to explain a weakness, avoid false positives, and recommend a useful fix.

## Explore the implementations

- [ReconForge: repository, documentation, and tests](https://github.com/AATHILDUCKY/github-osint-tool)
- [ducky-endpoints: repository, documentation, and tests](https://github.com/AATHILDUCKY/find-all-available-endpoints)
- [Recon Pipeline: repository, documentation, and tests](https://github.com/AATHILDUCKY/recon-pipeline)

[All security tools](/tools) · [Research focus](/research)
