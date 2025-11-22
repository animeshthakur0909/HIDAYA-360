# Client Portfolio Recommendation Logic

This document defines the logic for generating investment recommendations based on the user's profile and financial goals. It is designed to be used by an LLM to process user data and generate structured advice.

## 1. Input Variables (From User Profile)

The system uses the following variables extracted from the user's profile (see `profiling_questions.md`):

### Core Profile

* **Age Group:** `age_group` (YOUNG, MID_CAREER, SENIOR)
* **Life Stage:** `life_stage` (EARLY_CAREER, MID_CAREER, RETIRING)
* **Financial Segment:** `income_need` (HNWI, MODERATE_INCOME, LOW_ZERO_INCOME)
* **Time Horizon:** `time_horizon` (SHORT_TERM, MEDIUM_TERM, LONG_TERM)
* **Experience:** `experience_level` (BEGINNER, STABLE, ADVANCED)
* **Sharia Compliance:** `is_islamic_compliant` (true/false)

### Financial Goals (Advanced)

* **Monthly Income:** `monthly_income` (€)
* **Liquid Assets:** `liquid_assets` (€)
* **Total Debt:** `total_debt` (€)
* **Primary Goal:** `primary_goal` (Text)
* **Goal Target Amount:** `goal_amount` (€)
* **Goal Timeline:** `goal_timeline` (Years)
* **Monthly Contribution:** `monthly_investment` (€)
* **User Expected Return:** `expected_return` (%)

---

## 2. Risk Profiling Logic

Determine the **Risk Score (1-5)** and **Risk Profile** based on the inputs.

**Base Score by Age:**

* `YOUNG`: 4 (Aggressive)
* `MID_CAREER`: 3 (Moderate)
* `SENIOR`: 2 (Conservative)

**Adjustments:**

* **Experience:**
  * `BEGINNER`: -1
  * `ADVANCED`: +1
* **Time Horizon:**
  * `SHORT_TERM` (<3 yrs): Set Max Score to **2** (Conservative) regardless of other factors.
  * `LONG_TERM` (>10 yrs): +1 (Cap at 5)
* **Financial Health:**
  * High Debt (`total_debt` > 50% of annual `monthly_income` * 12): -1

**Final Risk Profile Mapping:**

* **1:** Ultra-Conservative (Preservation)
* **2:** Conservative (Income)
* **3:** Moderate (Balanced)
* **4:** Aggressive (Growth)
* **5:** Ultra-Aggressive (High Growth)

---

## 3. Asset Allocation Strategy

Based on the **Risk Profile**, recommend the following allocation.
*(If `is_islamic_compliant` is true, replace Bonds with Sukuk and ensure all Equities are Sharia-compliant)*

| Risk Profile | Equities (Stocks/ETFs) | Fixed Income (Bonds/Sukuk) | Gold/Commodities | Cash/Money Market |
| :--- | :--- | :--- | :--- | :--- |
| **Ultra-Conservative** | 10% | 70% | 5% | 15% |
| **Conservative** | 30% | 50% | 10% | 10% |
| **Moderate** | 50% | 35% | 10% | 5% |
| **Aggressive** | 70% | 20% | 5% | 5% |
| **Ultra-Aggressive** | 90% | 5% | 5% | 0% |

---

## 4. Financial Projection & Feasibility

Calculate the feasibility of the user's goal.

**Inputs:**

* $PV$ = `liquid_assets` (Initial Investment)
* $PMT$ = `monthly_investment` (Monthly Contribution)
* $n$ = `goal_timeline` (Years)
* $r$ = Annual Return Rate (Based on Risk Profile, see below)

**Assumed Annual Returns ($r$):**

* Ultra-Conservative: **3.0%**
* Conservative: **4.5%**
* Moderate: **6.0%**
* Aggressive: **8.0%**
* Ultra-Aggressive: **10.0%**

**Formula (Future Value):**
$$ FV = PV \times (1 + r)^n + PMT \times \frac{(1 + r)^n - 1}{r/12} $$
*(Note: This is a simplified formula. For precise monthly compounding, use $r/12$ for rate and $n*12$ for periods)*

**Feasibility Check:**

* **Gap:** $FV - \text{goal\_amount}$
* **Status:**
  * If $FV \ge \text{goal\_amount}$: **ACHIEVABLE**
  * If $FV < \text{goal\_amount}$: **UNACHIEVABLE** (Suggest increasing PMT or Timeline)

---

## 5. LLM Output Format

Generate the recommendation in the following JSON format:

```json
{
  "user_profile_summary": {
    "risk_score": 3,
    "risk_label": "Moderate",
    "recommended_strategy": "Balanced Growth"
  },
  "asset_allocation": {
    "equities": 50,
    "fixed_income": 35,
    "commodities": 10,
    "cash": 5
  },
  "financial_projection": {
    "projected_value": 150000,
    "goal_target": 200000,
    "is_achievable": false,
    "gap": -50000,
    "assumed_annual_return": 6.0
  },
  "recommendation_text": "Based on your goal to buy a house in 5 years...",
  "suggestions": [
    "Increase monthly contribution by €200 to reach your goal.",
    "Consider extending your timeline by 2 years."
  ]
}
```