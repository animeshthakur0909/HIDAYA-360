import { z } from 'zod'

// 13-Item Risk Tolerance Scale (Grable & Lytton)
export const riskToleranceQuestions = [
  {
    id: 1,
    question: "In general, how would your best friend describe you as a risk taker?",
    options: [
      { value: 1, label: "Willing to take high risk" },
      { value: 2, label: "Willing to take risks after completing adequate research" },
      { value: 3, label: "Cautious" },
      { value: 4, label: "A real risk adverse" }
    ]
  },
  {
    id: 2,
    question: "You are on a TV game show and can choose one of the following. Which would you take?",
    options: [
      { value: 4, label: "$1,000 in cash" },
      { value: 3, label: "A 50% chance at winning $5,000" },
      { value: 2, label: "A 25% chance at winning $10,000" },
      { value: 1, label: "A 5% chance at winning $100,000" }
    ]
  },
  {
    id: 3,
    question: "You have just finished saving for a 'once-in-a-lifetime' vacation. Three weeks before you plan to leave, you lose your job. You would:",
    options: [
      { value: 1, label: "Cancel the vacation" },
      { value: 2, label: "Take a much more modest vacation" },
      { value: 3, label: "Go as scheduled, reasoning that you need the time to prepare for a job search" },
      { value: 4, label: "Extend your vacation, because this might be your last chance to go first-class" }
    ]
  },
  {
    id: 4,
    question: "If you unexpectedly received $20,000 to invest, what would you do?",
    options: [
      { value: 1, label: "Deposit it in a bank account, money market account, or an insured CD" },
      { value: 2, label: "Invest it in safe high quality bonds or bond mutual funds" },
      { value: 3, label: "Invest it in stocks or stock mutual funds" }
    ]
  },
  {
    id: 5,
    question: "In terms of experience, how comfortable are you investing in stocks or stock mutual funds?",
    options: [
      { value: 1, label: "Not at all comfortable" },
      { value: 2, label: "Somewhat comfortable" },
      { value: 3, label: "Very comfortable" }
    ]
  },
  {
    id: 6,
    question: "When you think of the word 'risk' which of the following words comes to mind first?",
    options: [
      { value: 1, label: "Loss" },
      { value: 2, label: "Uncertainty" },
      { value: 3, label: "Opportunity" },
      { value: 4, label: "Thrill" }
    ]
  },
  {
    id: 7,
    question: "Some experts are predicting prices of assets such as gold, jewels, collectibles, and real estate (hard assets) to increase in value; bond prices may fall, however, experts tend to agree that government bonds are relatively safe. Most of your investment assets are now in high-interest government bonds. What would you do?",
    options: [
      { value: 1, label: "Hold the bonds" },
      { value: 2, label: "Sell the bonds, put half the proceeds into money market accounts, and the other half into hard assets" },
      { value: 3, label: "Sell the bonds and put the total proceeds into hard assets" },
      { value: 4, label: "Sell the bonds, put all the money into hard assets, and borrow additional money to buy more" }
    ]
  },
  {
    id: 8,
    question: "Given the best and worst case returns of the four investment choices below, which would you prefer?",
    options: [
      { value: 1, label: "$200 gain best case; $0 gain/loss worst case" },
      { value: 2, label: "$800 gain best case; $200 loss worst case" },
      { value: 3, label: "$2,600 gain best case; $800 loss worst case" },
      { value: 4, label: "$4,800 gain best case; $2,400 loss worst case" }
    ]
  },
  {
    id: 9,
    question: "In addition to whatever you own, you have been given $1,000. You are now asked to choose between:",
    options: [
      { value: 1, label: "A sure gain of $500" },
      { value: 3, label: "A 50% chance to gain $1,000 and a 50% chance to gain nothing" }
    ]
  },
  {
    id: 10,
    question: "In addition to whatever you own, you have been given $2,000. You are now asked to choose between:",
    options: [
      { value: 1, label: "A sure loss of $500" },
      { value: 3, label: "A 50% chance to lose $1,000 and a 50% chance to lose nothing" }
    ]
  },
  {
    id: 11,
    question: "Suppose a relative left you an inheritance of $100,000, stipulating in the will that you invest ALL the money in ONE of the following choices. Which one would you select?",
    options: [
      { value: 1, label: "A savings account or money market mutual fund" },
      { value: 2, label: "A mutual fund that owns stocks and bonds" },
      { value: 3, label: "A portfolio of 15 common stocks" },
      { value: 4, label: "Commodities like gold, silver, and oil" }
    ]
  },
  {
    id: 12,
    question: "If you had to invest $20,000, which of the following investment choices would you find most appealing?",
    options: [
      { value: 1, label: "60% in low-risk investments, 30% in medium-risk investments, 10% in high-risk investments" },
      { value: 2, label: "30% in low-risk investments, 40% in medium-risk investments, 30% in high-risk investments" },
      { value: 3, label: "10% in low-risk investments, 40% in medium-risk investments, 50% in high-risk investments" }
    ]
  },
  {
    id: 13,
    question: "Your trusted friend and neighbor, an experienced geologist, is putting together a group of investors to fund an exploratory gold mining venture. The venture could pay back 50 to 100 times the investment if successful. If the mine is a bust, the entire investment is worthless. Your friend estimates the chance of success is only 20%. If you had the money, how much would you invest?",
    options: [
      { value: 1, label: "Nothing" },
      { value: 2, label: "One month's salary" },
      { value: 3, label: "Three month's salary" },
      { value: 4, label: "Six month's salary" }
    ]
  }
]

export const riskAssessmentSchema = z.object({
  q1: z.number().min(1).max(4),
  q2: z.number().min(1).max(4),
  q3: z.number().min(1).max(4),
  q4: z.number().min(1).max(3),
  q5: z.number().min(1).max(3),
  q6: z.number().min(1).max(4),
  q7: z.number().min(1).max(4),
  q8: z.number().min(1).max(4),
  q9: z.number().min(1).max(3),
  q10: z.number().min(1).max(3),
  q11: z.number().min(1).max(4),
  q12: z.number().min(1).max(3),
  q13: z.number().min(1).max(4)
})

export type RiskAssessmentFormData = z.infer<typeof riskAssessmentSchema>

export function calculateRiskScore(answers: RiskAssessmentFormData): {
  score: number
  level: 'low' | 'below-average' | 'moderate' | 'above-average' | 'high'
  description: string
} {
  const score = Object.values(answers).reduce((sum: number, val) => sum + (val as number), 0)
  
  let level: 'low' | 'below-average' | 'moderate' | 'above-average' | 'high'
  let description: string
  
  if (score <= 18) {
    level = 'low'
    description = 'Low tolerance for risk. You prefer to preserve capital and are comfortable with modest, stable returns. Conservative investments like bonds, CDs, and money market funds suit your profile.'
  } else if (score <= 22) {
    level = 'below-average'
    description = 'Below-average tolerance for risk. You are cautious with investments and prefer relatively stable options with some potential for growth.'
  } else if (score <= 28) {
    level = 'moderate'
    description = 'Average/moderate tolerance for risk. You seek a balance between growth and stability, willing to accept some volatility for potentially higher returns. A diversified portfolio of stocks and bonds fits your profile.'
  } else if (score <= 32) {
    level = 'above-average'
    description = 'Above-average tolerance for risk. You are comfortable with market volatility and seek higher returns through growth-oriented investments.'
  } else {
    level = 'high'
    description = 'High tolerance for risk. You are comfortable with significant market volatility in pursuit of higher long-term returns. Growth stocks, emerging markets, and alternative investments align with your profile.'
  }
  
  return { score, level, description }
}
