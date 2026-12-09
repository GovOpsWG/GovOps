# Mean Time to Update Policy (MTUP)

**Proposer** · Anass Choukrani (@Heimdall313)

**Owner and version** · Owner to be confirmed · v0.3

**Status** · Proposed for evaluation · Access · Operational efficiency and potential savings

**References** · [Discussion #35](https://github.com/GovOpsWG/GovOps/discussions/35) · [GovOps TRACE Profile (GTP), §§4 and 7–9](../../standards/gtp/govops-trace-profile.md) · [Authorization Capability Catalog](../../standards/acc/README.md)

*Draft for review. Discussion #35 asks how quickly a governance decision reaches the point of action. The start, confirmation rules, seven-day follow-up and accompanying measures are proposed for evaluation. All figures are fictional.*

## 1. Purpose and benefit

**How long does it take for an approved rule to change behaviour everywhere it is required?**

A policy owner can distinguish delays in preparing a release from delays in distribution or enforcement. The application owner can identify systems that still require a code change. Report application types separately so a shift towards faster systems cannot mask a persistent delay elsewhere.

The primary benefit is operational responsiveness. Savings require evidence of effort or cost avoided. Business enablement is a secondary question. When a change grants a new partner access, the business owner can separately check whether the partner completed its first eligible operation.

## 2. Definition and calculation

### One change, one clock

The unit is one independently approved policy change with a stable change ID, a declared scope and an expected change in behaviour. Count it once across retries, releases and targets. Prefer a single capability and application class for the first evaluation.

| Point | Proposed rule | Evidence needed |
| --- | --- | --- |
| Start | Time of final authorisation for an immediately effective change. | Approval event from the authoritative change register. |
| Required targets | Freeze the list of application, region and enforcement-point combinations at approval. | Versioned inventory and applicable scope. |
| Target confirmation | First valid observation of the approved behaviour at that target after approval and activation of the intended release. | A discriminating check tied to a target, policy version and expected result. |
| End | First time all required targets have valid confirmations for the intended behaviour. | Latest valid confirmation across the roster, accounting for reversions. |

A check is discriminating when the old and new policies are expected to behave differently for the same controlled request. A release accepted by the deployment system only establishes deployment.

- **New restriction.** Replay a safe test case that was previously allowed. Verify that the enforcement point blocks it for the intended policy reason. A network error, unrelated denial or missing downstream event is insufficient.
- **New permission.** Use an eligible test principal previously denied. Observe the enforcement point permit and mediate the request under the intended rule. Use a harmless test resource. The business outcome is a separate observation.
- **Change with multiple required behaviours.** Confirm all specified cases per target. A reversion before completion invalidates the affected target's confirmation. Record a rollback after completion separately as a stability finding.

For example, approval is recorded at 09:00 UTC. The first target confirms at 10:15 and the second at 11:30. Elapsed time is **2.5 hours**. If the first target reverts at 11:00 and confirms again at 12:00, completion moves to **3 hours**.

### Calculation and reporting

Group changes by the UTC month of final approval, including the start and excluding the next month's start. Give each change the same follow-up. For the trial use **168 elapsed hours** from its own approval, including confirmation exactly at that deadline. Close the cohort only after the final change has received full follow-up and the agreed evidence-arrival allowance has passed.

Let **N** be all eligible approvals and **C** the number confirmed at every required target within follow-up. For each completed change, elapsed hours equal its end time minus its approval time.

- **MTUP = sum of elapsed hours for confirmed changes / C.**
- **Completion within follow-up = 100 × C / N.**
- **Unconfirmed at cut-off = N − C.** Show the reason, missing targets and age of the oldest still-open change at the reporting snapshot.

Report both measures, counts and their changes between two comparable approval cohorts. If C is zero, MTUP is *not calculable*. If N is zero, completion is also *not calculable*. Distinguish a confirmed delay from an evidence gap. When the population itself is unreliable, withhold the assessment.

### Counting and exceptional cases

1. Deduplicate approvals by authoritative change ID and revision. Repeated observations of one check count once. Independently reapproved changes use new identities with a link to the earlier change.
2. Keep scheduled changes separate. For those, report approval-to-effective waiting time and effective-to-enforcement delay separately. Record emergency changes without prior approval as exceptions outside this series.
3. Keep post-approval cancellations and supersessions in the approved cohort and show them separately when they prevent completion. Freeze the original scope. Investigate removed targets rather than silently shortening the roster.
4. Unknown targets, absent confirmations, inconsistent versions or unresolvable clock errors cannot complete a change. Track late completions separately. A verified event that occurred within the window but arrived late warrants a versioned correction.
5. Record observation frequency, source time zones and clock synchronisation. A probe every 15 minutes can introduce detection delay. The result measures time to observed enforcement. Use comparable probe schedules and flag instrumentation outages.

### Worked comparison

| Approval month | Changes and observed hours | MTUP | Confirmed within 168 hours |
| --- | --- | ---: | ---: |
| April | 2, 4 and 6 | 4 h | 3/3 · 100% |
| May | 1, 3 and one unconfirmed | 2 h | 2/3 · 66.7% |

The mean fell by **2 hours** while completion fell by **33.3 percentage points**. The slowest or least observable case is absent from the mean. If the third May change had been confirmed at 20 hours, the mean would have been 8 hours, twice April's figure.

**Optional sensitivity check.** For a cohort with verified open work, show cumulative waiting time observed through the cut-off, capped at 168 hours per change. In the example, with the third change known to remain pending, May gives (1 + 3 + 168) / 3 = 57.3 hours per approval. Label this separately from MTUP. Never impute a full wait when the only problem is missing evidence.

## 3. Evidence

| Input or field | Source and derivation | Use in the calculation |
| --- | --- | --- |
| Change ID, approval revision, decision time, effective time, change type and expected behaviour | External approval workflow. | Establish eligibility, start and cohort. |
| Inventory version, required targets, application class, affected capabilities | Change register and service inventory frozen at approval. | Define completion scope and segment results. |
| Release ID, policy bundle hash or build ID, deployment time and rollback events | Deployment system and release manifest bound to change ID. | Identify the intended artefact and invalidated confirmations. |
| `trace.policy.bundle_hash`, `policy_store_id`, `policy_store_version`, decision outcome and `trace.runtime.pdp_id` | TRACE authorization decision where available. | Corroborate the policy used and expected decision. |
| `trace.event.enforcement_point_id`, invocation outcome, typed parent links and operation references | TRACE invocation plus collector linkage where present. | Identify the mediated call at the expected target. |
| Probe ID, target, request case, observation time, expected and actual behaviour, evidence reference | Enforcement audit or controlled verification log. | Establish confirmation, including a block with no invocation. |

Join by change, release, target and check identity. A time match alone is insufficient. A legacy application may provide a build manifest and application audit record instead of a policy bundle. Document equivalent evidence and keep this class distinct. The GTP draft places `APPROVAL_GRANTED` and `POLICY_CHANGED` beyond the initial three event kinds. The initial evaluation therefore needs external approval and rollout sources.

## 4. Capability and business context

Record the capability mapping in force at approval. Resolve runtime events against the catalog effective at their signing time. Retain both versions and explain any remapping. Count a multi-capability change once overall. Show mixed rollouts as a separate class to avoid duplicating them in application-type comparisons.

Break down by dynamic policy engine, code release or mixed implementation, then by expansion versus restriction, rollout size and risk tier. Separate approval-to-release and release-to-last-confirmation durations when a common release timestamp exists. Identify the last target and whether the remaining delay came from enforcement or observation.

**Business enablement check.** For a partner expansion, link the eligible partner list to the change and a confirmed first production outcome. Report partners completing a first eligible operation within a declared period over all newly eligible partners with equal follow-up. Keep test probes out. Faster updates alone cannot establish adoption or revenue.

## 5. Interpretation and thresholds

The service and policy owners should set targets by application class and urgency. Seven days is a trial observation rule. No [heat-map threshold](../README.md#proposed-assessment-method) has been agreed. Withhold a favourable interpretation when completion falls, the target inventory is incomplete or observation quality changes materially.

**Evaluation.** Reconstruct one expansion and one restriction from approval to the final target, then repeat across two mature cohorts. Test duplicates, an incomplete rollout, a reversion, wrong-version evidence, a month-end approval and a check exactly at the deadline. Have an independent reviewer match the last target from the underlying records.

**Open decision.** Can each application class demonstrate the change at its last required enforcement point? Which follow-up and check frequency make the comparison meaningful?

[Metrics overview](../README.md) · [Evaluation and acceptance](../metric_development/acceptance_process_and_criteria.md)
