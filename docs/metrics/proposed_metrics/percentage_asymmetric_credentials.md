# Percentage Asymmetric Credentials (PAC)

**Proposer** · Anass Choukrani (@Heimdall313)

**Owner and version** · Owner to be confirmed · v0.3

**Status** · Proposed for evaluation · Identity · Risk management and accountability

**References** · [Discussion #34](https://github.com/GovOpsWG/GovOps/discussions/34) · [GovOps TRACE Profile (GTP), §§2, 8, 9, 13 and 14](../../standards/gtp/govops-trace-profile.md) · [Collector responsibilities](../../architecture/functional-components/evidence/collectors.md)

*Draft for review. The calculation follows Discussion #34. The initial boundary, evidence checks and reporting rules below are proposed choices. The examples are fictional.*

## 1. Purpose and benefit

**Where do important business operations still depend on shared secrets, and where is the authentication evidence too weak to tell?**

PAC measures how often the caller uses asymmetric authentication when exercising a capability. A rarely used credential and a credential that mediates a million calls carry very different operational weight. The unit is therefore a call.

The identity owner can prioritise migration of exposed workloads. The capability owner can check whether an apparent improvement reflects changed behaviour, different traffic or missing evidence. PAC is an indicator of authentication practice. Estimating incidents avoided or money saved would require additional evidence.

**First use case.** A payment service receives requests through an API gateway. The review concerns the workload that authenticates to that gateway. A customer may have used a passkey earlier in the same execution. That observation answers a different question about the human session.

## 2. Definition and calculation

### Population and boundary

Select a service, environment, enforcement point and authentication layer before collecting results. For the first evaluation, count each distinct workload invocation mediated at the protected API boundary. Include successful and failed invocations. Exclude health checks and synthetic probes only when they have an explicit, stable marker. Report exclusions.

An authorization decision without a mediated call contributes no invocation. A failure during authentication before mediation belongs in a separate authentication-failure report. Do not mix the customer's login, the workload's token acquisition and the API call into one ratio.

### Classification

Assign each eligible invocation to exactly one category. Retain the source reference and reason for every classification.

| Class | Admission rule | Example |
| --- | --- | --- |
| **A · Asymmetric** | A trusted verifier confirms private-key possession by the calling workload at the selected boundary, bound to this call or its authenticated connection. | The gateway validates a mutual TLS client handshake and binds the connection to the recorded workload. |
| **S · Known other** | Reliable evidence identifies a non-asymmetric method at that boundary, with no qualifying private-key proof. | A verified shared API secret. Report the shared-secret subset separately when other methods also occur. |
| **U · Unknown** | The method is absent, unrecognised, inconsistent or cannot be bound to the correct caller and layer. | A token issuer's signature is visible, but evidence of how the workload authenticated is missing. |

For a deliberately combined method, count A once if the documented method requires and verifies the caller's private-key proof. Put contradictory claims in U. Distinguish a combined method from two unrelated authentications. An upstream client assertion alone cannot establish possession at the API boundary.

### Measures and counting rules

Let **N = A + S + U**. Report the following together for each period and segment.

| Measure | Calculation | Use |
| --- | --- | --- |
| PAC | 100 × A / (A + S) | Adoption among invocations with a known method. |
| Unknown share | 100 × U / N | Visibility of the authentication method. |
| Verified share of all observed calls | 100 × A / N | Conservative view of confirmed use. |
| Possible range | 100 × A / N to 100 × (A + U) / N | Bounds if all unknown calls were classified, assuming observed classifications are correct. |

Publish A, S, U and N. A zero denominator makes that measure *not calculable*. If every method is unknown, the unknown share is 100% and PAC is unavailable. The range shows sensitivity to unknown methods. It carries no statistical confidence level.

1. Use the collector's UTC `invoked_at` and document its derivation. Compare two consecutive calendar months, including the start and excluding the next month's start. Use the same late-arrival allowance and restate revised periods. Separate series based on producer signing time.
2. Within each evidence domain, deduplicate identical deliveries by producer and record ID. Expand a batch into its individual `invocation_id` entries. Quarantine conflicting versions of the same identity and reconcile them before assessment. Count a genuinely mediated retry again.
3. Reconcile recorded calls to an independent gateway count for the same scope where available. Report missing calls separately. Assigning U presumes an observed invocation. Where the source population cannot be established, limit the claim to observed traffic.

### Worked comparison

| Month | A | S | U | PAC | Unknown share | Verified share |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| April | 60 | 40 | 0 | 60% | 0% | 60% |
| May | 60 | 15 | 25 | 80% | 25% | 60% |

PAC rose **20 percentage points**. The verified share stayed at 60%. May's range is 60% to 85%. Classifying all 25 unknowns as known other returns PAC to 60%. Investigate the missing methods before claiming a migration.

## 3. Evidence

| Input or field | Source and derivation | Use in the calculation |
| --- | --- | --- |
| `producer`, `record_id`, `trace.event_kind`, `trace.event.invocation` or `invocations[]` | Enforcement point emits `CAPABILITY_INVOKED`. Collector checks the producer, signature and permitted role. | Establish individual observed calls and suppress redelivery. |
| `trace.event.enforcement_point_id`, `trace.subject.workload_id`, trust domain | Signed runtime context and workload identity. | Fix the boundary and caller. |
| `trace.workload_authentication` | Optional GTP producer data. Inspect `authentication_layer`, `method`, `authenticated_workload_id` and `proof_ref`. | Verify the method and binding to the same subject and request. |
| Gateway verification result, connection reference, validity interval and workload binding | External verifier or gateway audit evidence, correlated by the collector. | Resolve missing information when the binding is unique. Ambiguous or expired matches remain unknown. |
| `invoked_at`, `capability_resolution`, authentication classification and reason | Collector projection plus a versioned method classification maintained for this evaluation. | Attribute each entry to its period and capability. The A/S/U classification is a proposed derivation. |

A record signature identifies the evidence producer. A certificate fingerprint identifies a credential. Neither alone proves that the caller used the private key. A session correlation through `sid` can establish a human login. Keep that evidence separate. Where a proxy terminates mutual TLS, record which party the verifier actually authenticated.

## 4. Capability and business context

Resolve the [Authorization Capability Catalog (ACC)](../../standards/acc/README.md) entry from the policy store ID and version, action and resource type. Preserve the mapping version and catalog version effective at `trace.signed_at`. Missing mappings remain visible. Count each call once overall even if it maps to several capabilities. Label overlapping segments so their counts are never summed as a total.

Report by capability, risk tier, caller type and enforcement point. Aggregate by summing counts. Compare like-for-like routes separately when traffic shifts. For example, 900 verified asymmetric catalogue calls and 100 payment calls with only ten asymmetric authentications produce 91% overall and 10% for payments, assuming all methods are known. Prioritise the payment path.

## 5. Interpretation and thresholds

The identity and capability owners should agree the boundary, target, acceptable unknown share and minimum source coverage for each risk tier. No universal thresholds are assumed. Leave the [heat map](../README.md#proposed-assessment-method) unassessed until those criteria and the reconciliation are adequate.

- A falling PAC with stable evidence coverage warrants a review of the affected callers and releases.
- A rising PAC with falling coverage warrants an evidence investigation first.
- Hardware backing, non-exportability and resistance to credential theft require their own evidence. PAC cannot establish them.

**Evaluation.** Reconcile two gateway exports to collector entries. Sample each class against independent verifier records. Include a human passkey paired with a shared workload secret, a missing method, a proxy, a batched invocation, a replayed record and a fresh retry. Ask a second reviewer to reproduce the counts with the same method mapping and then apply it to a second route.

**Open decision.** Should the first evaluation cover workload authentication at the API gateway, with human authentication reported separately? Which verifier can supply the caller binding for each accepted method?

[Metrics overview](../README.md) · [Evaluation and acceptance](../metric_development/acceptance_process_and_criteria.md)
