import { z } from 'zod'

export const AgeGroupEnum = z.enum(['YOUNG', 'MID_CAREER', 'SENIOR'])
export const LifeStageEnum = z.enum(['EARLY_CAREER', 'MID_CAREER', 'RETIRING'])
export const IncomeNeedEnum = z.enum(['HNWI', 'MODERATE_INCOME', 'LOW_ZERO_INCOME'])
export const TimeHorizonEnum = z.enum(['SHORT_TERM', 'MEDIUM_TERM', 'LONG_TERM'])
export const ExperienceLevelEnum = z.enum(['BEGINNER', 'STABLE', 'ADVANCED'])

export const profilingSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  age_group: AgeGroupEnum,
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Phone number is too short"),
  is_islamic_compliant: z.boolean().default(false),
  life_stage: LifeStageEnum,
  income_need: IncomeNeedEnum,
  time_horizon: TimeHorizonEnum,
  experience_level: ExperienceLevelEnum,
  // Advanced financial profile fields (optional)
  has_specific_goal: z.boolean().optional(),
  monthly_income: z.number().min(0).optional(),
  liquid_assets: z.number().min(0).optional(),
  total_debt: z.number().min(0).optional(),
  primary_goal: z.string().optional(),
  goal_amount: z.number().min(0).optional(),
  goal_timeline: z.number().min(1).optional(),
  monthly_investment: z.number().min(0).optional(),
  expected_return: z.number().min(0).max(100).optional(),
})

export type ProfilingFormData = z.infer<typeof profilingSchema>

export type QuestionOption = {
  label: string
  value: string | boolean
  description?: string
}

export type QuestionType = 'text' | 'email' | 'tel' | 'radio' | 'boolean' | 'number'

export type QuestionField = {
  name: keyof ProfilingFormData
  label: string
  type: QuestionType
  options?: QuestionOption[]
  placeholder?: string
}

export type ProfilingStep = {
  id: number
  title: string
  description?: string
  fields: QuestionField[]
}

export const profilingSteps: ProfilingStep[] = [
  {
    id: 1,
    title: "Personal Details",
    description: "Let's get to know you better.",
    fields: [
      {
        name: 'full_name',
        label: "May I have your full name?",
        type: 'text',
        placeholder: "John Doe"
      },
      {
        name: 'age_group',
        label: "How old are you today?",
        type: 'radio',
        options: [
          { label: "Under 35", value: "YOUNG" },
          { label: "35 to 55", value: "MID_CAREER" },
          { label: "Over 55", value: "SENIOR" }
        ]
      },
      {
        name: 'email',
        label: "Email Address",
        type: 'email',
        placeholder: "john@example.com"
      },
      {
        name: 'phone',
        label: "Phone Number",
        type: 'tel',
        placeholder: "+1 234 567 8900"
      },
      {
        name: 'is_islamic_compliant',
        label: "Are you looking for Sharia-compliant investment options?",
        type: 'boolean',
        options: [
          { label: "Yes", value: true },
          { label: "No", value: false }
        ]
      }
    ]
  },
  {
    id: 2,
    title: "Life Stage",
    fields: [
      {
        name: 'life_stage',
        label: "Which of the following best describes your current life stage?",
        type: 'radio',
        options: [
          { label: "Student / Early career", value: "EARLY_CAREER" },
          { label: "Mid-career professional", value: "MID_CAREER" },
          { label: "Pre-retirement / Retired", value: "RETIRING" }
        ]
      }
    ]
  },
  {
    id: 3,
    title: "Financial Segment",
    fields: [
      {
        name: 'income_need',
        label: "What is your approximate annual income and total net worth?",
        type: 'radio',
        options: [
          { label: "High Net Worth (Income > €100k OR Net Worth > €500k)", value: "HNWI" },
          { label: "Moderate Income (€25k - €100k)", value: "MODERATE_INCOME" },
          { label: "Low / Zero Income (< €25k)", value: "LOW_ZERO_INCOME" }
        ]
      }
    ]
  },
  {
    id: 4,
    title: "Investment Horizon",
    fields: [
      {
        name: 'time_horizon',
        label: "Over what period of time do you plan to invest towards your major goal(s)?",
        type: 'radio',
        options: [
          { label: "Less than 3 years", value: "SHORT_TERM" },
          { label: "3–10 years", value: "MEDIUM_TERM" },
          { label: "More than 10 years", value: "LONG_TERM" }
        ]
      }
    ]
  },
  {
    id: 5,
    title: "Experience Level",
    fields: [
      {
        name: 'experience_level',
        label: "How would you describe your investment experience and knowledge?",
        type: 'radio',
        options: [
          { label: "Beginner (No experience, basic understanding)", value: "BEGINNER" },
          { label: "Stable (Moderate knowledge, some experience)", value: "STABLE" },
          { label: "Advanced (Good/Excellent understanding, significant experience)", value: "ADVANCED" }
        ]
      }
    ]
  },
  {
    id: 6,
    title: "Detailed Financial Goals",
    description: "Optional: Share more details to get personalized recommendations",
    fields: [
      {
        name: 'has_specific_goal',
        label: "Do you have a specific investment target or projected outcome in mind?",
        type: 'boolean',
        options: [
          { label: "Yes", value: true },
          { label: "No", value: false }
        ]
      }
    ]
  },
  {
    id: 7,
    title: "Income & Assets",
    description: "Help us understand your financial situation",
    fields: [
      {
        name: 'monthly_income',
        label: "What is your average monthly income (after taxes)?",
        type: 'number',
        placeholder: "e.g., 3000"
      },
      {
        name: 'liquid_assets',
        label: "How much do you have in liquid savings or investments?",
        type: 'number',
        placeholder: "e.g., 10000"
      },
      {
        name: 'total_debt',
        label: "What is your total debt?",
        type: 'number',
        placeholder: "e.g., 5000"
      }
    ]
  },
  {
    id: 8,
    title: "Your Financial Goal",
    description: "What are you investing for?",
    fields: [
      {
        name: 'primary_goal',
        label: "What is your primary financial or life goal?",
        type: 'text',
        placeholder: "e.g., buying a property, early retirement, education funding"
      },
      {
        name: 'goal_amount',
        label: "How much money do you need to achieve this goal?",
        type: 'number',
        placeholder: "e.g., 200000"
      },
      {
        name: 'goal_timeline',
        label: "In how many years would you like to achieve this goal?",
        type: 'number',
        placeholder: "e.g., 10"
      }
    ]
  },
  {
    id: 9,
    title: "Investment Capacity",
    description: "Let's plan your investment strategy",
    fields: [
      {
        name: 'monthly_investment',
        label: "How much are you willing to invest each month toward your goal?",
        type: 'number',
        placeholder: "e.g., 500"
      },
      {
        name: 'expected_return',
        label: "What annual return would you expect from your investments? (%)",
        type: 'number',
        placeholder: "e.g., 7 (typically 4-8% for balanced portfolios)"
      }
    ]
  }
]
