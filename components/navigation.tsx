'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

export default function Navigation() {
  const pathname = usePathname()
  const [userName, setUserName] = useState<string | null>(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Check current auth state
    const checkAuthState = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session?.user) {
        // User is authenticated via Supabase
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name')
          .eq('id', session.user.id)
          .single()
        
        const name = profile?.full_name || session.user.email?.split('@')[0] || 'User'
        setUserName(name)
        sessionStorage.setItem('userName', name)
        sessionStorage.setItem('userEmail', session.user.email || '')
      } else {
        // Fall back to sessionStorage for non-authenticated users
        const name = sessionStorage.getItem('userName')
        setUserName(name)
      }
    }

    checkAuthState()

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event, session?.user?.email)
      
      if (event === 'SIGNED_IN' && session?.user) {
        // User just signed in
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('full_name')
          .eq('id', session.user.id)
          .single()
        
        const name = profile?.full_name || session.user.email?.split('@')[0] || 'User'
        setUserName(name)
        sessionStorage.setItem('userName', name)
        sessionStorage.setItem('userEmail', session.user.email || '')
      } else if (event === 'SIGNED_OUT') {
        // User signed out
        setUserName(null)
        sessionStorage.clear()
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut()
    } catch (error) {
      console.error('Logout error:', error)
    }
    
    // Clear session storage
    sessionStorage.clear()
    setUserName(null)
    setShowDropdown(false)
    window.location.href = '/'
  }

  const isActive = (path: string) => pathname === path

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b shadow-sm">
        <div className="mx-auto max-w-6xl px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Image 
              src="/logo_inaya.png" 
              alt="Inaya" 
              width={240} 
              height={80} 
              className="h-8 w-auto"
              priority
            />
          </Link>
          <nav aria-label="Main" className="flex gap-6 items-center text-sm font-medium">
            <Link 
              href="/" 
              className={`hover:text-primary-600 transition-colors ${isActive('/') ? 'text-primary-600 font-semibold' : ''}`}
            >
              Home
            </Link>
            
            {userName ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className={`flex items-center gap-1 hover:text-primary-600 transition-colors ${
                    isActive('/profile') || isActive('/assessment') || isActive('/products') ? 'text-primary-600 font-semibold' : ''
                  }`}
                >
                  Profile
                  <svg className={`w-4 h-4 transition-transform ${showDropdown ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                
                {showDropdown && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border py-2 z-50">
                    <div className="px-4 py-2 border-b">
                      <p className="text-xs text-gray-500">Signed in as</p>
                      <p className="text-sm font-semibold text-gray-900 truncate">{userName}</p>
                    </div>
                    <Link
                      href="/profile"
                      onClick={() => setShowDropdown(false)}
                      className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/assessment"
                      onClick={() => setShowDropdown(false)}
                      className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                    >
                      Risk Assessment
                    </Link>
                    <Link
                      href="/products"
                      onClick={() => setShowDropdown(false)}
                      className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                    >
                      Investment Products
                    </Link>
                    <div className="border-t mt-2 pt-2">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-1.5 rounded transition-colors"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </header>
    </>
  )
}
