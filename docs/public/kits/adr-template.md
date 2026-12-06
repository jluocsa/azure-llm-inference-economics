<!--
REPOSITORY HYGIENE & OWNERSHIP NOTICE (DO NOT REMOVE BEFORE FILING):
- Store live engagement ADRs ONLY in the target application repository (for example: docs/decisions/ADR-NNN-<slug>.md).
- NEVER commit organization-specific ADRs, tenant/subscription GUIDs, internal emails, custom pricing quotes, or stakeholder names to the public Frontier LLM Inference Economics repository.
- Keep scope high-signal: write 3-5 ADRs per rollout for hard-to-reverse, high-cost, or cross-workstream decisions (~1-2 pages each).
- Track only decision-blocking assumptions, [Validate] probes, and sign-offs under "What Is Still Open" — track day-to-day sprint work in GitHub Issues / Azure Boards.
-->

# ADR-NNN: <Short Imperative Title of the Architecture Decision>

| Field | Value |
| :--- | :--- |
| **ADR ID** | `ADR-NNN` |
| **Status** | `Proposed` \| `Accepted (Provisional — Open [Validate])` \| `Accepted` \| `Superseded by ADR-MMM` |
| **Date** | `<YYYY-MM-DD>` (Last updated: `<YYYY-MM-DD>`) |
| **Workload / Service** | `<agent-or-platform-service-name>` |
| **Target Model, SKU & Region** | `<e.g., gpt-6.2-sol (2026-11-17), Data Zone PTU-M + Standard PAYG spillover, East US 2>` |
| **Decision Owners (Roles)** | `<Solution Architect Lead, Platform/APIM Lead, Risk/Security Reviewer, FinOps Owner>` |
| **Playbook & Controls** | `<e.g., Prompt Caching Playbook · C1–C15, Regulated Profile · C-WP1–C-WP4>` |
| **Learn Constraints Verified** | `<YYYY-MM-DD>` (`[M]` links verified against Microsoft Learn) |

---

## 1. Context & Decision Trigger

<!-- 3-5 sentences: What business/workload constraint or platform wave (model retirement, residency, ethical wall, seasonal traffic cliff, latency SLO) forces a decision now? State concrete order-of-magnitude numbers (RPM, token shape, peak/off-peak ratio, compliance boundary). -->

- **Trigger:** `<Why this decision is required now>`
- **Workload Shape:** `<Stateless vs. stateful runtime, input/output token profile, off-peak vs. peak RPM>`
- **Non-Negotiable Constraints:** `<Residency, ethical-wall isolation, latency SLO, chargeback, auditability>`

---

## 2. Verified Platform Constraints (`[M]`)

<!-- Separate verified Microsoft Learn platform rules from design opinions. Record the exact model snapshot, SKU boundary, and Learn reference URL so future reviewers know when platform changes invalidate this ADR. -->

- `[M]` **<Constraint 1>:** `<Published Azure / Microsoft Foundry rule, token threshold, or SKU boundary>` — *Source: `<Microsoft Learn URL>` (Verified `<YYYY-MM-DD>`)*
- `[M]` **<Constraint 2>:** `<Published isolation, residency, pricing, or normalized weight rule>` — *Source: `<Microsoft Learn URL>` (Verified `<YYYY-MM-DD>`)*

---

## 3. Decision (`[Arch]` & `[Agree]`)

<!-- State the exact architectural choice unambiguously in active voice, plus any target release SLOs or documented tailoring/waivers. -->

We will adopt **`<chosen architecture pattern / SKU / wire configuration>`** `[Arch]`:

1. **<Primary Design Rule 1>:** `<Exact runtime, prefix order, routing, or isolation configuration>`
2. **<Primary Design Rule 2>:** `<Exact gateway, spillover, sharding, or observability rule>`
3. **Agreed SLOs & Tailoring (`[Agree]`):** `<Target hit rate, cached share, R/W ratio, latency p95, saturation ceiling, or explicit approved waiver with compensating control>`

---

## 4. Alternatives Considered & Trade-Offs (`[Arch]`)

| Option | Pros | Cons / Failure Modes | Capacity / TCO Impact | Disposition |
| :--- | :--- | :--- | :--- | :--- |
| **Option 1 (Chosen):** `<Name>` | `<Key benefits>` | `<Residual risk or operational complexity>` | `<Quantified PTU / PAYG / latency impact>` | **Chosen** |
| **Option 2:** `<Name>` | `<Key benefits>` | `<Why it fails constraint or over-spends>` | `<Quantified comparison>` | **Rejected** |
| **Option 3:** `<Name>` | `<Key benefits>` | `<Why it fails constraint or over-spends>` | `<Quantified comparison>` | **Rejected** |

---

## 5. Consequences, Controls & Verification Mapping

### Key Consequences

- **Positive:** `<Quantified capacity, latency, isolation, or governance gain>`
- **Negative / Operational Cost:** `<Required middleware change, APIM policy maintenance, extra test fixture, or monitoring overhead>`

### Hub Control & Automated Kit Traceability

| Control ID | Verification Mechanism / Kit | Target Evidence Location (Customer Repo / Workspace) |
| :--- | :--- | :--- |
| `<e.g., C1–C4, C6, C8>` | `pcr_lint.py` (`PCR001–PCR006`) in PR CI | `<link to CI workflow / PR check>` |
| `<e.g., C10, C12, C-WP3>` | 2-pass golden evaluation suite (50–200 cases) | `<link to eval harness / report>` |
| `<e.g., C7, C11, C13–C14>` | `ptu-cache-release-gate.kql` + peak concurrency load test | `<link to App Insights workbook / load report>` |
| `<e.g., C15, C-WP1–C-WP4>` | Migration Readiness Record & snapshot-pinning config | `<link to IaC / release sign-off record>` |

---

## 6. Open `[Validate]` Items & Decision Blockers (What Is Still Open)

<!--
STRICT SCOPE RULE:
- List ONLY unresolved assumptions, subscription/regional [Validate] probes, or formal sign-offs that could still alter or block this decision.
- Do NOT turn this table into a sprint task backlog.
- Keep ADR status as `Accepted (Provisional — Open [Validate])` until every Blocking Gate item below is Closed, then update status to `Accepted`.
-->

| ID | Open Item / Unverified Assumption (`[Validate]`) | Verification Probe / Kit | Owner Role | Blocking Gate | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `VAL-1` | `<e.g., Target region Data Zone PTU-M & Standard spillover burst quota availability>` | Foundry Quota Calculator + regional deployment test | Platform Lead | Pre-Phase 2 Provisioning | `Open` |
| `VAL-2` | `<e.g., Empirical 2-pass cache hit rate & zero Pos 4–6 writes under chosen mode>` | 2-pass cache probe + `ptu-cache-release-gate.kql` | App Engineering Lead | Phase 3 `C12` Gate | `Open` |
| `VAL-3` | `<e.g., Formal Risk/Compliance sign-off on isolation posture & output invariance>` | Risk review packet + `C-WP2` attestation | Second-Line Risk | Pre-Cutover `C15` | `Open` |

---

## 7. Revisit & Supersede Triggers

Re-open or supersede this ADR immediately if any of the following occur:

1. **Model Wave / Retirement Trigger:** `<e.g., Pinned model snapshot receives retirement notice or newer model changes PTU-M breakpoint/weight rules>`
2. **Capacity / Traffic Trigger:** `<e.g., Sustained off-peak RPM exceeds baseline saturation ceiling or input prompts cross the 272K long-context tier>`
3. **Compliance / Residency Trigger:** `<e.g., New engagement MSA or regional regulation alters cache isolation or Data Zone boundary requirements>`

---

## 8. References & Evidence Links

- **Microsoft Learn (`[M]`):** `<Authoritative Learn URLs cited in Section 2>`
- **Inference Economics Reference:** `<Playbook chapter / profile / kit URL used>`
- **Target Repo Artifacts:** `<Relative links to PRs, IaC templates, APIM policy XML, KQL outputs, and C15 Readiness Record>`
