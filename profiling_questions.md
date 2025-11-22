# User Profiling & Schema Mapping

This document outlines the profiling questions and how they map to the `public.user_profiles` database schema.

**Target Table:** `public.user_profiles`
**Purpose:** To guide the AI in asking questions that derive the specific enum values required by the database constraints.

---

## 1. Personal Details
*Fields: `full_name`, `age_group`, `phone`, `email`, `is_islamic_compliant`*

**1.1 May I have your full name?**
*   **Target:** `full_name` (text)

**1.2 How old are you today?**
*   **Target:** `age_group` (enum)
*   **Logic:**
    *   Under 35 $\rightarrow$ `YOUNG`
    *   35 to 55 $\rightarrow$ `MID_CAREER`
    *   Over 55 $\rightarrow$ `SENIOR`

**1.3 Could you share your preferred contact details (email or phone)?**
*   **Target:** `email` (text), `phone` (text)

**1.4 Are you looking for Sharia-compliant investment options?**
*   **Target:** `is_islamic_compliant` (boolean)
*   **Logic:**
    *   Yes $\rightarrow$ `true`
    *   No $\rightarrow$ `false` (Default)

---

## 2. Life Stage
*Fields: `life_stage`*

**2.1 Which of the following best describes your current life stage?**
*   **Target:** `life_stage` (enum)
*   **Logic:**
    *   Student / Early career $\rightarrow$ `EARLY_CAREER`
    *   Mid-career professional $\rightarrow$ `MID_CAREER`
    *   Pre-retirement / Retired $\rightarrow$ `RETIRING`

---

## 3. Financial Segment (Income & Wealth)
*Fields: `income_need`*
*(Note: Schema column `income_need` uses values indicative of Wealth Segment: HNWI, MODERATE, LOW)*

**3.1 What is your approximate annual income and total net worth?**
*   **Target:** `income_need` (enum)
*   **Logic (Multi-step evaluation):**
    *   **HNWI**: Annual Income > €100,000 **OR** Net Worth > €500,000 (Liquid)
    *   **MODERATE_INCOME**: Annual Income €25,000 - €100,000
    *   **LOW_ZERO_INCOME**: Annual Income < €25,000

---

## 4. Investment Horizon
*Fields: `time_horizon`*

**4.1 Over what period of time do you plan to invest towards your major goal(s)?**
*   **Target:** `time_horizon` (enum)
*   **Logic:**
    *   Less than 3 years $\rightarrow$ `SHORT_TERM`
    *   3–10 years $\rightarrow$ `MEDIUM_TERM`
    *   More than 10 years $\rightarrow$ `LONG_TERM`

---

## 5. Experience Level
*Fields: `experience_level`*

**5.1 How would you describe your investment experience and knowledge?**
*   **Target:** `experience_level` (enum)
*   **Logic:**
    *   **BEGINNER**: No experience, "Basic understanding", or "None".
    *   **STABLE**: "Moderate knowledge", some experience with funds/stocks.
    *   **ADVANCED**: "Good/Excellent understanding", significant experience, comfortable with fluctuations.

*(The following detailed risk questions help confirm the `experience_level` classification)*

**5.2 Risk & Experience Validation Questions:**
*   *Have you invested in stocks or mutual funds before?* (Yes $\rightarrow$ leans STABLE/ADVANCED)
*   *How do you react to a 20% drop in portfolio value?* (Panic sell $\rightarrow$ leans BEGINNER; Buy more $\rightarrow$ leans ADVANCED)
*   *Do you prioritize capital protection or growth?* (Protection $\rightarrow$ leans BEGINNER/STABLE; Growth $\rightarrow$ leans ADVANCED)

---

## Summary of Schema Constraints

| Column | Type | Allowed Values |
| :--- | :--- | :--- |
| `age_group` | text (check) | `YOUNG`, `MID_CAREER`, `SENIOR` |
| `life_stage` | text (check) | `EARLY_CAREER`, `MID_CAREER`, `RETIRING` |
| `time_horizon` | text (check) | `SHORT_TERM`, `MEDIUM_TERM`, `LONG_TERM` |
| `income_need` | text (check) | `HNWI`, `MODERATE_INCOME`, `LOW_ZERO_INCOME` |
| `experience_level` | text (check) | `BEGINNER`, `STABLE`, `ADVANCED` |
| `is_islamic_compliant`| boolean | `true`, `false` |
 

 

 