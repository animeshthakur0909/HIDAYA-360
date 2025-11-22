'use client'

import { useEffect, useState } from 'react'

interface UserProfile {
  age_group?: string
  life_stage?: string
  income_need?: string
  time_horizon?: string
  experience_level?: string
  is_islamic_compliant?: boolean
  monthly_income?: number
  liquid_assets?: number
  total_debt?: number
  primary_goal?: string
  goal_amount?: number
  goal_timeline?: number
  monthly_investment?: number
  expected_return?: number
  has_specific_goal?: boolean
}

interface Recommendation {
  risk_score: number
  risk_label: string
  recommended_strategy: string
  asset_allocation: {
    equities: number
    fixed_income: number
    commodities: number
    cash: number
  }
  financial_projection?: {
    projected_value: number
    goal_target: number
    is_achievable: boolean
    gap: number
    assumed_annual_return: number
  }
  recommendation_text: string
  suggestions: string[]
}

export default function PortfolioRecommendation({ profile }: { profile: UserProfile }) {
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    console.log('PortfolioRecommendation - Profile received:', profile)
    if (profile) {
      const rec = generateRecommendation(profile)
      console.log('Generated recommendation:', rec)
      setRecommendation(rec)
      setLoading(false)
    } else {
      setLoading(false)
    }
  }, [profile])

  const generateRecommendation = (profile: UserProfile): Recommendation => {
    // Calculate risk score
    let riskScore = 3 // Default moderate

    // Base score by age (with fallback)
    if (profile.age_group === 'YOUNG') riskScore = 4
    else if (profile.age_group === 'MID_CAREER') riskScore = 3
    else if (profile.age_group === 'SENIOR') riskScore = 2

    // Adjust by experience (with fallback)
    if (profile.experience_level === 'BEGINNER') riskScore -= 1
    else if (profile.experience_level === 'ADVANCED') riskScore += 1

    // Adjust by time horizon (with fallback)
    if (profile.time_horizon === 'SHORT_TERM') riskScore = Math.min(riskScore, 2)
    else if (profile.time_horizon === 'LONG_TERM') riskScore = Math.min(riskScore + 1, 5)

    // Adjust by financial health
    if (profile.monthly_income && profile.total_debt) {
      const annualIncome = profile.monthly_income * 12
      if (profile.total_debt > annualIncome * 0.5) {
        riskScore -= 1
      }
    }

    // Cap risk score
    riskScore = Math.max(1, Math.min(5, riskScore))

    console.log('Calculated risk score:', riskScore, 'from profile:', {
      age_group: profile.age_group,
      experience_level: profile.experience_level,
      time_horizon: profile.time_horizon
    })

    // Map to risk label
    const riskLabels = [
      'Ultra-Conservative',
      'Conservative',
      'Moderate',
      'Aggressive',
      'Ultra-Aggressive'
    ]
    const riskLabel = riskLabels[riskScore - 1]

    // Asset allocation
    const allocations = [
      { equities: 10, fixed_income: 70, commodities: 5, cash: 15 },
      { equities: 30, fixed_income: 50, commodities: 10, cash: 10 },
      { equities: 50, fixed_income: 35, commodities: 10, cash: 5 },
      { equities: 70, fixed_income: 20, commodities: 5, cash: 5 },
      { equities: 90, fixed_income: 5, commodities: 5, cash: 0 }
    ]
    const asset_allocation = allocations[riskScore - 1]

    // Financial projection (if goal data available)
    let financial_projection
    if (profile.has_specific_goal && profile.goal_amount && profile.goal_timeline && profile.monthly_investment) {
      const returnRates = [0.03, 0.045, 0.06, 0.08, 0.10]
      const r = returnRates[riskScore - 1]
      const n = profile.goal_timeline
      const pv = profile.liquid_assets || 0
      const pmt = profile.monthly_investment

      // Calculate FV with monthly compounding
      const monthlyRate = r / 12
      const months = n * 12
      const fv = pv * Math.pow(1 + r, n) + pmt * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)

      financial_projection = {
        projected_value: Math.round(fv),
        goal_target: profile.goal_amount,
        is_achievable: fv >= profile.goal_amount,
        gap: Math.round(fv - profile.goal_amount),
        assumed_annual_return: r * 100
      }
    }

    // Generate recommendation text
    let recommendation_text = `Based on your ${riskLabel.toLowerCase()} risk profile, we recommend a ${
      riskScore <= 2 ? 'capital preservation' : riskScore === 3 ? 'balanced growth' : 'growth-focused'
    } strategy.`

    if (profile.primary_goal) {
      recommendation_text += ` Your goal of ${profile.primary_goal} `
      if (financial_projection) {
        recommendation_text += financial_projection.is_achievable
          ? `is achievable with your current investment plan.`
          : `will require adjustments to your investment strategy.`
      }
    }

    // Generate suggestions
    const suggestions: string[] = []

    if (profile.is_islamic_compliant) {
      suggestions.push('Focus on Sharia-compliant investment products (Sukuk, halal stocks)')
    }

    if (financial_projection && !financial_projection.is_achievable) {
      const additionalMonthly = Math.ceil(Math.abs(financial_projection.gap) / (profile.goal_timeline! * 12))
      suggestions.push(`Increase monthly contribution by €${additionalMonthly} to reach your goal`)
      suggestions.push(`Consider extending your timeline by ${Math.ceil(profile.goal_timeline! * 0.2)} years`)
    }

    if (profile.experience_level === 'BEGINNER') {
      suggestions.push('Start with ETFs and mutual funds for diversification')
      suggestions.push('Consider working with a financial advisor')
    }

    if (riskScore >= 4) {
      suggestions.push('Maintain an emergency fund covering 6 months of expenses')
      suggestions.push('Review and rebalance your portfolio quarterly')
    }

    return {
      risk_score: riskScore,
      risk_label: riskLabel,
      recommended_strategy: `${riskLabel} Portfolio`,
      asset_allocation,
      financial_projection,
      recommendation_text,
      suggestions: suggestions.length > 0 ? suggestions : ['Complete your profile for personalized recommendations']
    }
  }

  if (loading) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-lg animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    )
  }

  if (!recommendation) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Portfolio Recommendation</h2>
        <div className="text-center py-8">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <p className="text-gray-600 mb-4">Complete your profile assessment to get personalized recommendations</p>
          <a
            href="/assessment/profile"
            className="inline-block bg-primary-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
          >
            Complete Profile
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Portfolio Recommendation</h2>
        <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
          recommendation.risk_score <= 2 ? 'bg-blue-100 text-blue-800' :
          recommendation.risk_score === 3 ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {recommendation.risk_label}
        </span>
      </div>

      <p className="text-gray-700 mb-6">{recommendation.recommendation_text}</p>

      {/* Asset Allocation */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Asset Allocation</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-primary-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-primary-600 mb-1">
              {recommendation.asset_allocation.equities}%
            </div>
            <div className="text-sm text-gray-600">Equities</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-green-600 mb-1">
              {recommendation.asset_allocation.fixed_income}%
            </div>
            <div className="text-sm text-gray-600">Fixed Income</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-yellow-600 mb-1">
              {recommendation.asset_allocation.commodities}%
            </div>
            <div className="text-sm text-gray-600">Commodities</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg text-center">
            <div className="text-3xl font-bold text-gray-600 mb-1">
              {recommendation.asset_allocation.cash}%
            </div>
            <div className="text-sm text-gray-600">Cash</div>
          </div>
        </div>
      </div>

      {/* Financial Projection */}
      {recommendation.financial_projection && (
        <div className="mb-6 bg-gradient-to-r from-primary-50 to-primary-100 p-6 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Goal Progress Projection</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <div className="text-sm text-gray-600 mb-1">Projected Value</div>
              <div className="text-2xl font-bold text-gray-900">
                €{recommendation.financial_projection.projected_value.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 mb-1">Goal Target</div>
              <div className="text-2xl font-bold text-gray-900">
                €{recommendation.financial_projection.goal_target.toLocaleString()}
              </div>
            </div>
          </div>
          <div className={`p-4 rounded-lg ${
            recommendation.financial_projection.is_achievable 
              ? 'bg-green-100 text-green-800' 
              : 'bg-amber-100 text-amber-800'
          }`}>
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                {recommendation.financial_projection.is_achievable ? (
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                ) : (
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                )}
              </svg>
              <span className="font-semibold">
                {recommendation.financial_projection.is_achievable ? 'Goal Achievable!' : 'Adjustments Needed'}
              </span>
            </div>
            <p className="text-sm mt-2">
              {recommendation.financial_projection.is_achievable
                ? `You're on track to exceed your goal by €${Math.abs(recommendation.financial_projection.gap).toLocaleString()}`
                : `You'll need an additional €${Math.abs(recommendation.financial_projection.gap).toLocaleString()} to reach your goal`
              }
            </p>
          </div>
        </div>
      )}

      {/* Suggestions */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Recommendations</h3>
        <ul className="space-y-2">
          {recommendation.suggestions.map((suggestion, index) => (
            <li key={index} className="flex items-start">
              <svg className="w-5 h-5 text-primary-600 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-gray-700">{suggestion}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <a
          href="/products"
          className="block w-full text-center bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Browse Investment Products
        </a>
      </div>
    </div>
  )
}
