'use client'

import { AllocationPieChart } from './components/AllocationPieChart'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'
import PortfolioRecommendation from '../dashboard/components/PortfolioRecommendation'

const RISK_OPTIONS = [
  { value: 'high', label: 'Ultra-Aggressive (High Tolerance)' },
  { value: 'above-average', label: 'Aggressive (Above-Average)' },
  { value: 'moderate', label: 'Moderate (Average)' },
  { value: 'below-average', label: 'Conservative (Below-Average)' },
  { value: 'low', label: 'Ultra-Conservative (Low Tolerance)' }
]

const TIME_HORIZON_OPTIONS = [
  { value: 'SHORT_TERM', label: '0-24 months' },
  { value: 'MEDIUM_TERM', label: '3-7 years' },
  { value: 'LONG_TERM', label: '8+ years' }
]

const INCOME_NEED_OPTIONS = [
  { value: 'HNWI', label: 'HNWI' },
  { value: 'MODERATE_INCOME', label: 'Moderate Income' },
  { value: 'LOW_ZERO_INCOME', label: 'Low/Zero Income' }
]

const LIFE_STAGE_OPTIONS = [
  { value: 'EARLY_CAREER', label: 'Early Career' },
  { value: 'MID_CAREER', label: 'Mid Career' },
  { value: 'RETIRING', label: 'Retiring' }
]

export default function ProfilePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [profileCompleted, setProfileCompleted] = useState(false)
  const [riskAssessmentCompleted, setRiskAssessmentCompleted] = useState(false)
  const [riskLevel, setRiskLevel] = useState<string | null>(null)
  const [riskScore, setRiskScore] = useState<number | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userId, setUserId] = useState<string | null>(null)
  const [profile, setProfile] = useState({
    full_name: '',
    phone: '',
    age_group: '',
    experience_level: '',
    time_horizon: '',
    income_need: '',
    life_stage: '',
    is_islamic_compliant: false,
  })

  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Check sessionStorage first
        const userName = sessionStorage.getItem('userName')
        const userEmail = sessionStorage.getItem('userEmail')
        const storedProfile = sessionStorage.getItem('userProfile')
        const storedRiskLevel = sessionStorage.getItem('riskLevel')
        const storedRiskScore = sessionStorage.getItem('riskScore')
        
        let initialProfile = {
          full_name: userName || '',
          phone: '',
          age_group: '',
          experience_level: '',
          time_horizon: '',
          income_need: '',
          life_stage: '',
          is_islamic_compliant: false,
        }

        if (storedProfile) {
          const parsedProfile = JSON.parse(storedProfile)
          initialProfile = { ...initialProfile, ...parsedProfile }
          setProfileCompleted(true)
        }

        if (storedRiskLevel) {
          setRiskAssessmentCompleted(true)
          setRiskLevel(storedRiskLevel)
          setRiskScore(storedRiskScore ? parseInt(storedRiskScore) : null)
        }

        setProfile(initialProfile)

        // Try to load from Supabase if configured
        try {
          const { data: { user }, error: authError } = await supabase.auth.getUser()
          
          if (user && !authError) {
            setIsAuthenticated(true)
            setUserId(user.id)
            
            // Load profile from database
            const { data: dbProfile } = await supabase
              .from('user_profiles')
              .select('*')
              .eq('id', user.id)
              .single()

            // Load risk assessment from database
            const { data: assessments } = await supabase
              .from('risk_assessments')
              .select('*')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false })
              .limit(1)

            const { data: packages } = await supabase
              .from('product_packages')
              .select('*')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false })

            if (dbProfile) {
              setUserData({ profile: dbProfile, packages })
              setProfile({
                full_name: dbProfile.full_name || '',
                phone: dbProfile.phone || '',
                age_group: dbProfile.age_group || '',
                experience_level: dbProfile.experience_level || '',
                time_horizon: dbProfile.time_horizon || '',
                income_need: dbProfile.income_need || '',
                life_stage: dbProfile.life_stage || '',
                is_islamic_compliant: dbProfile.is_islamic_compliant || false,
              })
              setProfileCompleted(true)
            } else {
              setUserData({ 
                profile: { 
                  email: userEmail || user.email,
                  ...initialProfile
                } 
              })
            }

            if (assessments && assessments.length > 0) {
              setRiskAssessmentCompleted(true)
              setRiskLevel(assessments[0].risk_level)
              setRiskScore(assessments[0].risk_score)
              sessionStorage.setItem('riskLevel', assessments[0].risk_level)
              sessionStorage.setItem('riskScore', assessments[0].risk_score.toString())
            }
          } else {
            setIsAuthenticated(false)
            setUserData({ 
              profile: { 
                email: userEmail,
                ...initialProfile
              }
            })
          }
        } catch (dbError) {
          console.log('Supabase error, using sessionStorage:', dbError)
          setIsAuthenticated(false)
          setUserData({ 
            profile: { 
              email: userEmail,
              ...initialProfile
            }
          })
        }
      } catch (error) {
        console.error('Error loading profile:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUserData()
  }, [router])

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      
      if (authError || !user) {
        sessionStorage.setItem('userName', profile.full_name)
        sessionStorage.setItem('userProfile', JSON.stringify(profile))
        
        const updatedProfile = {
          email: sessionStorage.getItem('userEmail') || '',
          ...profile
        }
        
        setUserData({ ...userData, profile: updatedProfile })
        alert('Profile updated in session! Note: To persist data permanently, please sign up or log in.')
        setEditMode(false)
        return
      }

      const profileData = {
        id: user.id,
        email: user.email || '',
        ...profile,
        updated_at: new Date().toISOString()
      }

      const { data: upsertedData, error: upsertError } = await supabase
        .from('user_profiles')
        .upsert(profileData, { onConflict: 'id' })
        .select()
        .single()

      if (upsertError) throw upsertError

      if (upsertedData) {
        setUserData({ ...userData, profile: upsertedData })
        setProfileCompleted(true)
      }

      alert('Profile updated successfully!')
      setEditMode(false)
    } catch (error: any) {
      console.error('Error saving profile:', error)
      alert(`Error saving profile: ${error.message || 'Please try again.'}`)
    } finally {
      setSaving(false)
    }
  }

  const handleChange = (field: string, value: string | boolean) => {
    setProfile({ ...profile, [field]: value })
  }

  const getRiskLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'conservative': return 'bg-blue-100 text-blue-800'
      case 'moderate': return 'bg-yellow-100 text-yellow-800'
      case 'aggressive': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Authentication Status Banner */}
        {!isAuthenticated && (
          <div className="mb-6 bg-amber-50 border-2 border-amber-300 rounded-lg p-4 shadow-md">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div className="flex-1">
                <h3 className="font-semibold text-amber-900 mb-1">⚠️ Profile Not Saved Permanently</h3>
                <p className="text-sm text-amber-800 mb-3">
                  You're using the app without authentication. Your profile changes are saved in your browser session only.
                </p>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors text-sm"
                >
                  Sign Up / Login to Save Permanently
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome, {userData?.profile?.full_name || 'Investor'}!
          </h1>
          <p className="text-gray-600">Manage your investment profile and portfolio</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Investment Profile Assessment Card */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Investment Profile</h2>
              {profileCompleted && (
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>

            {profileCompleted ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">Your Profile Details:</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.experience_level && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                        {profile.experience_level}
                      </span>
                    )}
                    {profile.time_horizon && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-semibold">
                        {profile.time_horizon.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </div>
                
                <p className="text-sm text-gray-700">
                  Your investment profile is set. You can update it anytime.
                </p>

                <Link
                  href="/assessment/profile"
                  className="block w-full bg-gray-100 text-gray-800 text-center py-2 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Update Profile
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-700">
                  Complete your investment profile to get personalized recommendations.
                </p>
                
                <Link
                  href="/assessment/profile"
                  className="block w-full bg-primary-600 text-white text-center py-3 px-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Start Profiling
                </Link>
              </div>
            )}
          </div>

          {/* Risk Score Assessment Card */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Risk Score</h2>
              {riskAssessmentCompleted && (
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>

            {riskAssessmentCompleted ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600 mb-2">Your Risk Level:</p>
                  <div className="flex items-center gap-3">
                    <span className={`px-4 py-2 rounded-full font-semibold text-sm ${getRiskLevelColor(riskLevel || '')}`}>
                      {riskLevel?.toUpperCase().replace('-', ' ')}
                    </span>
                    {riskScore && (
                      <span className="text-gray-600">Score: {riskScore}/47</span>
                    )}
                  </div>
                </div>
                
                <p className="text-sm text-gray-700">
                  Your risk tolerance has been assessed.
                </p>

                <Link
                  href="/assessment/risk"
                  className="block w-full bg-gray-100 text-gray-800 text-center py-2 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Retake Assessment
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-700">
                  Take our scientific risk assessment to determine your risk tolerance score.
                </p>
                
                <Link
                  href="/assessment/risk"
                  className="block w-full bg-primary-600 text-white text-center py-3 px-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Calculate Risk Score
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Asset Allocation Chart */}
        {profileCompleted && riskAssessmentCompleted && (
          <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Recommended Asset Allocation</h2>
            <p className="text-gray-600 mb-6">
              Based on your risk profile, time horizon, income needs, and life stage.
            </p>
            <AllocationPieChart
              riskLevel={riskLevel}
              timeHorizon={profile.time_horizon}
              incomeNeed={profile.income_need}
              lifeStage={profile.life_stage}
            />
          </div>
        )}

        {/* Portfolio Recommendation Card */}
        {profileCompleted && (
          <div className="mb-6">
            <PortfolioRecommendation profile={{
              ...profile,
              ...userData?.profile
            }} />
          </div>
        )}

        {/* Investment Products Card - Full Width */}
        <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Investment Products</h2>
          
          {profileCompleted && riskAssessmentCompleted ? (
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-4 border border-primary-200">
                <p className="text-sm font-semibold text-primary-900 mb-2">
                  ✓ Personalized Recommendations Ready
                </p>
                <p className="text-sm text-primary-800">
                  View products matched to your investment profile and risk score.
                </p>
              </div>

              <Link
                href="/products"
                className="block w-full bg-primary-600 text-white text-center py-3 px-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
              >
                Browse Investment Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-gray-600">
                <svg className="w-6 h-6 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <div>
                  <p className="font-semibold text-gray-900 mb-1">Complete Assessments First</p>
                  <p className="text-sm">
                    To view personalized product recommendations, please complete both your Investment Profile and Risk Score assessment.
                  </p>
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <p className="text-sm text-gray-600 mb-3">You can still browse our products:</p>
                <Link
                  href="/products"
                  className="block w-full bg-gray-100 text-gray-800 text-center py-2 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  Browse All Products
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Account Info */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Account Information
                </h2>
                <p className="text-primary-100 text-sm mt-1">Manage your personal details and preferences</p>
              </div>
              <button
                onClick={() => setEditMode(!editMode)}
                className="px-4 py-2 bg-white text-primary-600 rounded-lg hover:bg-primary-50 transition-colors font-semibold shadow-md"
              >
                {editMode ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>
          </div>

          <div className="p-6">
            {editMode ? (
              <form onSubmit={(e) => { e.preventDefault(); handleSaveProfile(); }} className="space-y-6">
                {/* Personal Information Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    Personal Information
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={profile.full_name}
                        onChange={(e) => handleChange('full_name', e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                        placeholder="+1 (555) 000-0000"
                      />
                    </div>
                  </div>
                </div>

                {/* Investment Profile Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    Investment Profile
                  </h3>
                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Risk Profile - Added based on .md file */}
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Risk Profile (Simulation)</label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {RISK_OPTIONS.map((option) => (
                          <label key={option.value} className={`
                            flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
                            ${riskLevel === option.value ? 'bg-primary-50 border-primary-500 ring-1 ring-primary-500' : 'bg-white border-gray-200 hover:border-primary-200'}
                          `}>
                            <input
                              type="radio"
                              name="risk_level"
                              value={option.value}
                              checked={riskLevel === option.value}
                              onChange={(e) => setRiskLevel(e.target.value)}
                              className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                            />
                            <span className="text-sm font-medium text-gray-700">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Age Group</label>
                      <select
                        value={profile.age_group}
                        onChange={(e) => handleChange('age_group', e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
                      >
                        <option value="">Select age group</option>
                        <option value="YOUNG">🎓 Young (Early career)</option>
                        <option value="MID_CAREER">💼 Mid-Career</option>
                        <option value="SENIOR">🏖️ Senior (Near retirement)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Experience Level</label>
                      <select
                        value={profile.experience_level}
                        onChange={(e) => handleChange('experience_level', e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
                      >
                        <option value="">Select experience level</option>
                        <option value="BEGINNER">⭐ Beginner</option>
                        <option value="STABLE">⭐⭐ Stable</option>
                        <option value="ADVANCED">⭐⭐⭐ Advanced</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Investment Time Horizon</label>
                      <div className="grid sm:grid-cols-3 gap-3">
                        {TIME_HORIZON_OPTIONS.map((option) => (
                          <label key={option.value} className={`
                            flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
                            ${profile.time_horizon === option.value ? 'bg-primary-50 border-primary-500 ring-1 ring-primary-500' : 'bg-white border-gray-200 hover:border-primary-200'}
                          `}>
                            <input
                              type="radio"
                              name="time_horizon"
                              value={option.value}
                              checked={profile.time_horizon === option.value}
                              onChange={(e) => handleChange('time_horizon', e.target.value)}
                              className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                            />
                            <span className="text-sm font-medium text-gray-700">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Income Level</label>
                      <div className="grid sm:grid-cols-3 gap-3">
                        {INCOME_NEED_OPTIONS.map((option) => (
                          <label key={option.value} className={`
                            flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
                            ${profile.income_need === option.value ? 'bg-primary-50 border-primary-500 ring-1 ring-primary-500' : 'bg-white border-gray-200 hover:border-primary-200'}
                          `}>
                            <input
                              type="radio"
                              name="income_need"
                              value={option.value}
                              checked={profile.income_need === option.value}
                              onChange={(e) => handleChange('income_need', e.target.value)}
                              className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                            />
                            <span className="text-sm font-medium text-gray-700">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Life Stage</label>
                      <div className="grid sm:grid-cols-3 gap-3">
                        {LIFE_STAGE_OPTIONS.map((option) => (
                          <label key={option.value} className={`
                            flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
                            ${profile.life_stage === option.value ? 'bg-primary-50 border-primary-500 ring-1 ring-primary-500' : 'bg-white border-gray-200 hover:border-primary-200'}
                          `}>
                            <input
                              type="radio"
                              name="life_stage"
                              value={option.value}
                              checked={profile.life_stage === option.value}
                              onChange={(e) => handleChange('life_stage', e.target.value)}
                              className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                            />
                            <span className="text-sm font-medium text-gray-700">{option.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preferences Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                      <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                      </svg>
                    </div>
                    Investment Preferences
                  </h3>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="islamic"
                        checked={profile.is_islamic_compliant}
                        onChange={(e) => handleChange('is_islamic_compliant', e.target.checked)}
                        className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500 mt-0.5"
                      />
                      <div className="flex-1">
                        <label htmlFor="islamic" className="text-sm font-semibold text-emerald-900 cursor-pointer">
                          Shariah-Compliant Investments Only
                        </label>
                        <p className="text-xs text-emerald-700 mt-1">
                          Show only Islamic finance products that comply with Shariah principles (no interest-based income, ethical screening)
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 bg-gradient-to-r from-primary-600 to-primary-700 text-white py-3 px-4 rounded-lg font-semibold hover:from-primary-700 hover:to-primary-800 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </span>
                    ) : (
                      'Save Changes'
                    )}
                  </button>
                </div>
              </form>
            ) : (
              <div>
                {/* Display Mode */}
                <div className="space-y-6">
                  {/* Personal Info Display */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Personal Information</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Full Name</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.full_name || 'Not set'}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Email</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.email}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Phone</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.phone || 'Not set'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Investment Profile Display */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Investment Profile</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Age Group</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.age_group?.replace('_', ' ') || 'Not set'}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Experience Level</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.experience_level || 'Not set'}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Time Horizon</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.time_horizon?.replace('_', ' ') || 'Not set'}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Income Level</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.income_need?.replace('_', ' ') || 'Not set'}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="text-xs text-gray-500 mb-1">Life Stage</div>
                        <div className="font-semibold text-gray-900">{userData?.profile?.life_stage?.replace('_', ' ') || 'Not set'}</div>
                      </div>
                    </div>
                  </div>

                  {/* Preferences Display */}
                  <div>
                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Preferences</h3>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center gap-3">
                        {userData?.profile?.is_islamic_compliant ? (
                          <>
                            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                              <svg className="w-5 h-5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">Shariah-Compliant Portfolio</div>
                              <div className="text-sm text-gray-600">Only showing Islamic finance products</div>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center">
                              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </div>
                            <div>
                              <div className="font-semibold text-gray-900">Standard Portfolio</div>
                              <div className="text-sm text-gray-600">Showing all available products</div>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Info Banner */}
                {(!userData?.profile?.age_group || !userData?.profile?.experience_level) && (
                  <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex gap-3">
                      <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div className="text-sm text-blue-800">
                        <p className="font-semibold mb-1">Complete Your Profile</p>
                        <p>Add your investment profile details to receive better product recommendations tailored to your needs.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
