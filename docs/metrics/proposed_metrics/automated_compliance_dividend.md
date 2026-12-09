# Automated Compliance Dividend (ACD)

**Proposer** · Anass Choukrani (@Heimdall313)

**Owner and version** · Owner to be confirmed · v0.3

**Status** · Proposed for evaluation · Governance · Savings and return on investment

**References** · [Discussion #37](https://github.com/GovOpsWG/GovOps/discussions/37) · [Continuous compliance](../../architecture/functional-components/compliance.md) · [GovOps TRACE Profile (GTP)](../../standards/gtp/govops-trace-profile.md)

*Draft for review. The title follows Discussion #37. The assessment unit, cost allocation and net calculation are proposed choices. Every amount and time estimate in the example is fictional.*

## 1. Purpose and benefit

**How much economic value does automated compliance work release after accounting for the time and money invested in GovOps?**

A control owner may have fewer hours of manual evidence preparation and still face a higher audit bill. A finance lead may see a reduction in spending while overdue assessments accumulate. ACD reconciles comparable work, quality and cost before supporting a decision to extend automation.

The primary benefit is the estimated net value of manual work and external fees avoided. Report cash expenditure and staff capacity separately. If released capacity supports additional assurance work, record which new assessments actually took place before claiming business enablement.

## 2. Definition and calculation

### Establish an equivalent unit of work

Start with one control, such as a monthly check that payment approvals have the required authorization evidence. One case is one required assessment of that control for one application and one reporting period. A case may reference thousands of TRACE records. Each case counts once, including when it is reopened.

Use a register of required cases independent of the automation. Agree the sampling plan, evidence quality, completion deadline, review standard and sign-off requirements. Reconcile completed, overdue, excluded and reopened cases. Record manual exceptions and rework. A passing control and a correctly reported failure can both represent completed assessments.

### Estimate three amounts in the same currency

| Amount | Calculation | Include |
| --- | --- | --- |
| **B · Comparable manual baseline** | Sum of current case counts by complexity group × corresponding manual unit costs, plus applicable fixed fees once. | Manual evidence gathering, reconciliation, review, correction and comparable external audit fees. |
| **R · Remaining compliance cost** | Actual review and exception hours × applicable loaded rates, plus residual invoices and other direct costs. | Manual checks, remediation of evidence gaps, audit preparation, rework and external review still needed. |
| **I · Attributable GovOps investment** | Allocated implementation cost for the period + recurring operating cost attributable to this scope. | Engineering and onboarding time, integration, licences, infrastructure, maintenance and support. |

Estimate manual unit costs from comparable historical records or a matched manual sample. Record dates, sample sizes, activities, rates, units, currency and uncertainty. Use the same price basis across the comparison. If the mix changes, price each period's actual mix at frozen manual rates and also compare identical case types.

Assign shared costs through a documented driver such as measured service usage. Reconcile allocations to the original cost pool. A shared audit invoice enters only once. Exclude costs already embedded in loaded rates. Record unallocated amounts and test whether a plausible allocation would change the decision.

### Report the result

- **Gross avoided cost = B − R.**
- **Estimated ACD = B − R − I** in currency per period. Retain negative results.
- **Period ROI = 100 × ACD / I** when I is positive. This compares the dividend to the investment charge for that period. A whole-project return requires a separate investment horizon and cash flows.
- **Net value per case = ACD / comparable cases** when the case count is positive. Also show the number of cases and the hours released by role.

Compare two closed accounting months. Assign each case to its due period and accrue later rework back to it. State the closing cut-off and restatement policy. Report changes in currency and percentage points using unrounded inputs. Missing material inputs leave the estimate unassessed. Zero investment makes ROI *not calculable*. With no comparable work, show incurred costs separately and withhold the case comparison.

### Fictional baseline and worked comparison

Assume 100 applications, one assessment per application and identical assurance in April and May. All cases are signed off. The manual baseline includes one hour of internal work per case at €80 and a fixed monthly €2,000 audit fee.

| Component | April | May |
| --- | ---: | ---: |
| Manual review without automation | 100 h × €80 | 100 h × €80 |
| External audit without automation | €2,000 | €2,000 |
| **B · Manual baseline** | **€10,000** | **€10,000** |
| Remaining review including exceptions | 60 h × €80 | 45 h × €80 |
| Remaining external audit fees | €1,200 | €900 |
| **R · Remaining work** | **€6,000** | **€4,500** |
| Allocated setup cost | €1,000 | €1,000 |
| GovOps operations | 10 h × €100 | 10 h × €100 |
| Hosting | €1,000 | €1,000 |
| **I · GovOps investment** | **€3,000** | **€3,000** |
| Gross avoided cost | €4,000 | €5,500 |
| **Estimated ACD** | **€1,000** | **€2,500** |
| Value per case | €10 | €25 |
| Period ROI | 33.3% | 83.3% |

The €12,000 setup cost comprises 100 engineering hours at €100 and €2,000 in external setup fees. The example allocates that cost evenly over 12 months. This is a modelling assumption for review.

**What changed?** The dividend grew by €1,500, or €15 per case. Period ROI rose by 50 percentage points. The change comprises 15 fewer review hours worth €1,200 and €300 lower audit fees. Reporting €1,500 as cash saved would overstate the change.

**Cash check.** Assume fixed payroll and that setup was paid before April. Compare the €2,000 manual invoice with remaining audit fees plus hosting. Recurring external cash savings are −€200 in April and +€100 in May. Include the €2,000 external setup payment in the actual payment period for a cash-flow review. Do not deduct it again from the economic dividend.

**Sensitivity.** May breaks even at a comparable baseline of €7,500, or €75 per case at this volume. With a fixed €2,000 audit fee, that implies €55 of manual labour per case. Holding the baseline fixed, 18.75 additional review hours at €80 would erase the improvement over April.

## 3. Evidence

| Input or field | Source and derivation | Use in the calculation |
| --- | --- | --- |
| Case ID, control, application, due period, complexity, review outcome, sign-off and reopening | External assessment register and reviewer records. | Establish scope, completeness and equivalent assurance independently of evidence volume. |
| Capability and control mapping versions, assessment ID, evidence references | Compliance service or an equivalent assessment export, linked to verified TRACE records. | Identify which cases used automated evidence and how exceptions were resolved. |
| Manual activities, sample sizes, hours, rates and comparable fees | Historical time studies, work records, contracts and Finance. | Construct B and document a plausible range. |
| Residual time entries, invoice lines and corrections | Reviewer time records and accounts payable. | Determine R. Deduplicate by source and line ID. |
| Implementation records, service costs, allocation driver and useful life | Engineering records, platform billing and Finance. | Determine I and reconcile shared allocations. |

Trace the path from the case register to the assessment result, control requirement and supporting evidence. Record the automation path as manual, assisted, automated or unknown. Include manual fallbacks in the in-scope cost. Avoid selecting only successful automated cases. TRACE cannot supply a historical labour rate or an auditor's invoice. These external inputs must retain their own provenance.

## 4. Capability and business context

Report by control, business unit and case complexity. Use the effective [ACC](../../standards/acc/README.md) and control mapping versions to show which capabilities benefit. A control may support several capabilities. Allocate shared value once or display it only at control level. Preserve unmapped cases. Reconcile every breakdown to the same totals.

## 5. Interpretation and thresholds

Finance and the control owner should agree the investment horizon, quality conditions, cash treatment and threshold before using a [heat-map colour](../README.md#proposed-assessment-method). Zero marks arithmetic break-even. Adoption criteria remain open. Leave the assessment open when assurance changed, the backlog is unexplained, or material cost data are missing.

A positive dividend with deteriorating quality calls for investigation. A negative dividend during onboarding may justify revisiting scale and fixed costs. Compare equivalent controls or a matched manual sample before attributing a change to GovOps. Document changes in audit contracts, staffing rates and case mix.

**Evaluation.** Recalculate one control for two closed periods. Ask Finance to reconcile invoices and investment allocations and an independent reviewer to check equivalent assurance. Test an omitted rework entry, a duplicated invoice, lower manual effort, a missing rate, a reopened case and a zero investment charge. Have another contributor reproduce the calculation with the documented inputs.

**Open decision.** Is a control assessment the right initial unit, or is a cost per transaction defensible for this control? Which cost records and assurance checks can an auditor independently confirm?

[Metrics overview](../README.md) · [Evaluation and acceptance](../metric_development/acceptance_process_and_criteria.md)
