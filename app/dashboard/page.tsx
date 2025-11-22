'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function DashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [userData, setUserData] = useState<any>(null)

  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Try to get user profile from session storage first
        const storedProfile = sessionStorage.getItem('userProfile')
        const userName = sessionStorage.getItem('userName')
        const userEmail = sessionStorage.getItem('userEmail')
        
        if (storedProfile) {
          const profile = JSON.parse(storedProfile)
          setUserData({ 
            profile: { ...profile, full_name: profile.full_name || userName, email: profile.email || userEmail },
            packages: []
          })
          setLoading(false)
          return
        } else if (userName) {
          setUserData({ 
            profile: { full_name: userName, email: userEmail },
            packages: []
          })
          setLoading(false)
          return
        }

        // Try Supabase if configured
        try {
          const { data: { user } } = await supabase.auth.getUser()
          
          if (user) {
            const { data: profile } = await supabase
              .from('user_profiles')
              .select('*')
              .eq('id', user.id)
              .single()

            const { data: packages } = await supabase
              .from('product_packages')
              .select('*')
              .eq('user_id', user.id)
              .order('created_at', { ascending: false })

            setUserData({ profile, packages })
          }
        } catch (dbError) {
          console.log('Supabase not configured')
        }
      } catch (error) {
        console.error('Error loading dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUserData()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="bg-white p-8 rounded-lg shadow-xl text-center">
            <div className="mb-6">
              <svg className="w-20 h-20 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <h1 className="text-3xl font-bold text-gray-900 mb-3">Welcome to Your Dashboard</h1>
              <p className="text-gray-600 mb-6">
                Get started by completing your risk assessment to build a personalized investment portfolio.
              </p>
              <div className="flex gap-4 justify-center">
                <a
                  href="/"
                  className="bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Get Started
                </a>
                <a
                  href="/assessment"
                  className="bg-gray-200 text-gray-800 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Take Assessment
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome back, {userData?.profile?.full_name || 'Investor'}!</h1>
          <p className="text-gray-600">Manage your investment portfolio</p>
        </div>

        <div className="grid gap-6 mb-6">
          {/* Investment Packages Card */}
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Your Investment Packages</h2>
            {userData?.packages?.length > 0 ? (
              <div className="space-y-4">
                {userData.packages.map((pkg: any) => (
                  <div key={pkg.id} className="border p-4 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold text-lg">{pkg.package_type} Package</span>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        pkg.status === 'signed' ? 'bg-green-100 text-green-800' :
                        pkg.status === 'active' ? 'bg-blue-100 text-blue-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {pkg.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">Created: {new Date(pkg.created_at).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-600">{pkg.products?.length || 0} products selected</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-4">No investment packages yet. Start by taking the risk assessment!</p>
                <a
                  href="/assessment"
                  className="inline-block bg-primary-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Take Assessment
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
