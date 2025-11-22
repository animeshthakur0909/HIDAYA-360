# Business Process Flow - Hidaya 360 Investment Platform

## High-Level Process Overview

```mermaid
graph LR
    %% High Level Flow
    Lead[Lead & Consult] --> Profile[Profiling]
    Profile --> Analysis[AI Analysis]
    Analysis --> Strategy[Strategy Gen]
    Strategy --> Active[Activation]
    Active --> Monitor[Monitoring]

    style Lead fill:#e1f5fe,stroke:#01579b
    style Profile fill:#fff3e0,stroke:#e65100
    style Analysis fill:#e8f5e9,stroke:#1b5e20
    style Strategy fill:#f3e5f5,stroke:#4a148c
    style Active fill:#fff8e1,stroke:#f57f17
    style Monitor fill:#eceff1,stroke:#37474f
```

## Detailed Process Flows

The process is divided into three main phases:

1. **Onboarding**: Lead capture, consultation, and profiling.
2. **Intelligence**: Multi-dimensional analysis and strategy generation.
3. **Execution**: Selection, agreement, and ongoing monitoring.

### Phase 1: Onboarding & Profiling (Stages 1-4)

```mermaid
graph TD
    subgraph "Stage 1: Lead"
    User[User] -->|Visits| Landing[Landing Page]
    Landing -->|Submits| Form[Contact Form]
    Form --> DB[(Lead DB)]
    end

    subgraph "Stage 2: Consult"
    DB -->|Notify| Analyst
    Analyst -->|Schedule| Meeting[Consultation]
    Meeting -->|Invite| Platform[Platform Access]
    end

    subgraph "Stage 3 & 4: Profiling"
    Platform -->|Login| FinProf[Financial Profile]
    FinProf -->|Data| UserDB[(User Profile)]
    UserDB --> Risk[Risk Assessment]
    Risk -->|Score| RiskDB[(Risk Score)]
    end
```

## Process Stages

### Stage 1: Lead Capture & Initial Contact

**Duration**: Immediate - 24 hours

1. User visits landing page
2. Submits contact form (Name, Email, Phone, Message)
3. Lead automatically captured in database
4. Analyst receives notification

**Data Collected**:

- Full name
- Email address
- Phone number
- Initial inquiry message
- Timestamp

---

### Stage 2: Analyst Consultation

**Duration**: 1-3 days

1. Analyst reviews lead information
2. Schedules meeting with user (phone/video/in-person)
3. Discusses:
   - Investment goals and objectives
   - Current financial situation
   - Expectations and concerns
   - Shariah compliance requirements
4. Explains the assessment process
5. Guides user through account creation

**Analyst Actions**:

- Initial qualification
- Relationship building
- Education on Islamic finance
- Platform orientation

---

### Stage 3: Assessment 1 - Financial Profiling

**Duration**: 15-20 minutes

User completes comprehensive financial profile questionnaire:

#### Personal Information

- Full name
- Age group (Young/Mid-Career/Senior)
- Contact details

#### Financial Situation

- Monthly income
- Liquid assets (readily available funds)
- Total debt obligations
- Net worth assessment

#### Investment Planning

- **Primary Goal**: Wealth growth, income generation, preservation
- **Goal Amount**: Target investment amount
- **Goal Timeline**: Short-term (0-2 years), Medium (3-7 years), Long-term (8+ years)
- **Monthly Investment**: Planned monthly contribution

#### Preferences

- Experience level (Beginner/Intermediate/Advanced)
- Life stage (Early career/Mid-career/Retiring)
- Income need classification (HNWI/Moderate/Low)
- **Shariah Compliance**: Yes/No preference

**Data Captured in**: `user_profiles` table

---

### Stage 4: Assessment 2 - Risk Tolerance

**Duration**: 10-15 minutes

Scientific 13-Item Risk Tolerance Questionnaire (Grable & Lytton):

#### Question Categories

1. Investment experience
2. Risk comfort level
3. Financial stability
4. Time horizon attitudes
5. Market volatility reactions
6. Investment objectives
7. Loss tolerance
8. Speculative willingness
9. Conservative vs aggressive preference
10. Return expectations
11. Asset allocation preferences
12. Market timing beliefs
13. Overall risk philosophy

#### Scoring System

- Each question: 1-5 points
- Total score range: 13-47 points

#### Risk Level Classification

| Score Range | Risk Level | Investment Style |
|-------------|------------|------------------|
| 13-18 | Ultra-Conservative | Maximum safety, minimal volatility |
| 19-25 | Conservative | Safety focus, steady returns |
| 26-32 | Moderate | Balanced growth and safety |
| 33-39 | Aggressive | Growth focus, higher volatility |
| 40-47 | Ultra-Aggressive | Maximum growth, high risk |

**Data Captured in**: `risk_assessments` table

---

### Phase 2: Intelligence & Strategy (Stages 5-6)

```mermaid
graph TD
    subgraph "Stage 5: Analysis"
    Input[(User Data)] --> Engine{Analysis Engine}
    Engine -->|Dim 1| Age[Age]
    Engine -->|Dim 2| Exp[Experience]
    Engine -->|Dim 3| Time[Horizon]
    Engine -->|Dim 4| Inc[Income]
    Engine -->|Dim 5| Life[Life Stage]
    Engine -->|Dim 6| Risk[Risk Tol]
    Engine -->|Dim 7| Islam[Shariah]
    end

    subgraph "Stage 6: Strategy"
    Age & Exp & Time & Inc & Life & Risk & Islam --> Match[Matching Algo]
    Match --> Pkg1[Conservative]
    Match --> Pkg2[Balanced]
    Match --> Pkg3[Growth]
    end
```

### Stage 5: Multi-Dimensional Analysis

**Duration**: Automatic/Instant

The system analyzes user data across 7 key dimensions:

#### 1. Age Group Dimension

- **Young** (<35): Higher risk capacity, longer time horizon
- **Mid-Career** (35-55): Balanced approach, peak earning
- **Senior** (>55): Capital preservation, income focus

#### 2. Experience Level Dimension

- **Beginner**: Simple, diversified products
- **Intermediate**: Moderate complexity
- **Advanced**: Sophisticated instruments

#### 3. Time Horizon Dimension

- **Short-term** (0-2 years): Liquid, low-risk assets
- **Medium-term** (3-7 years): Balanced portfolio
- **Long-term** (8+ years): Growth-oriented allocation

#### 4. Income Need Dimension

- **HNWI**: High minimum investments, exclusive products
- **Moderate Income**: Standard investment options
- **Low/Zero Income**: Low minimum, accessible products

#### 5. Life Stage Dimension

- **Early Career**: Aggressive growth, long accumulation
- **Mid-Career**: Balanced growth and protection
- **Retiring**: Income generation, preservation

#### 6. Risk Tolerance Dimension

- Based on assessment score (13-47)
- Primary driver of product matching

#### 7. Islamic Compliance Dimension

- **Yes**: Only Shariah-compliant products
- **No**: All products available

**Algorithm**: Cross-dimensional matching with weighted scoring

---

### Stage 6: Investment Package Generation

**Duration**: Automatic/Instant

System generates 3-4 personalized investment strategy packages:

#### Package Components

1. **Strategy Name**: E.g., "Balanced Growth Islamic Portfolio"
2. **Asset Allocation**: Percentage breakdown
   - Stocks: X%
   - Bonds/Sukuk: Y%
   - ETFs: Z%
   - Gold: W%
   - REITs: V%
   - Alternative investments: U%

3. **Product Selection**: 5-20 specific products
   - Product name and code
   - Asset class
   - Expected return
   - Risk level
   - Minimum investment
   - Islamic compliance status

4. **Performance Metrics**:
   - Expected annual return
   - Volatility estimate
   - Sharpe ratio
   - Maximum drawdown

5. **Investment Summary**:
   - Total required investment
   - Recommended monthly contribution
   - Time to goal estimate

#### Package Examples

**Conservative Islamic Package**:

- 60% Sukuk bonds
- 20% Islamic equity index
- 10% Gold
- 10% Cash/Money market
- Expected return: 4-6% annually

**Balanced Growth Package**:

- 40% Global Islamic equities
- 30% REITs
- 20% Sukuk bonds
- 10% Gold
- Expected return: 7-9% annually

**Aggressive Growth Package**:

- 70% Growth stocks (tech, emerging markets)
- 15% Alternative investments
- 10% Crypto (Shariah-compliant)
- 5% Gold
- Expected return: 12-18% annually

---

### Phase 3: Execution & Monitoring (Stages 7-9)

```mermaid
graph TD
    subgraph "Stage 7: Selection"
    Pkgs[Packages] --> Review{User Review}
    Review -->|Consult| Analyst
    Analyst -->|Advice| Review
    Review -->|Select| Choice[Final Selection]
    end

    subgraph "Stage 8: Activation"
    Choice --> Docs[Legal Docs]
    Docs --> Sign[E-Signature]
    Sign --> Active[(Portfolio Active)]
    end

    subgraph "Stage 9: Monitoring"
    Active --> Dash[Dashboard]
    Dash --> Track[Performance Tracking]
    Track --> Rebal{Rebalance?}
    Rebal -->|Yes| Action[Adjust Strategy]
    Rebal -->|No| Track
    end
```

### Stage 7: User Review & Selection

**Duration**: 1-7 days

1. User reviews generated packages on platform
2. Analyst available for consultation
3. User can:
   - Compare packages side-by-side
   - View detailed product information
   - See performance projections
   - Request package adjustments
4. Analyst provides additional guidance if needed
5. User selects preferred package

**User Actions**:

- Review asset allocation charts
- Analyze risk-return trade-offs
- Ask questions to analyst
- Select investment package

---

### Stage 8: Agreement & Activation

**Duration**: 15-30 minutes

1. **Final Review**: User reviews complete package details
2. **Terms & Conditions**: Investment agreement presentation
3. **Risk Disclosure**: Comprehensive risk warnings
4. **Electronic Signature**: User signs agreement digitally
5. **Package Activation**: System activates selected package
6. **Confirmation**: User receives confirmation email

**Legal Documents**:

- Investment advisory agreement
- Risk disclosure statement
- Fee schedule
- Privacy policy
- Terms of service

**Data Captured in**: `product_packages` and `signatures` tables

---

### Stage 9: Portfolio Management (Ongoing)

**Duration**: Continuous

#### Dashboard Access

- Real-time portfolio valuation
- Performance tracking vs benchmarks
- Asset allocation visualization
- Transaction history
- Document repository

#### Monitoring

- Regular performance reviews
- Rebalancing recommendations
- Market update notifications
- Analyst check-ins (quarterly)

#### Rebalancing Triggers

- Significant market movements
- Asset drift beyond threshold (±5%)
- Life changes (marriage, children, retirement)
- Goal modifications

#### Analyst Follow-up

- Quarterly performance reviews
- Annual strategy reassessment
- Ad-hoc consultations as needed
- Rebalancing execution
