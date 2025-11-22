'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import SignatureCanvas from 'react-signature-canvas'
import { supabase } from '@/lib/supabase/client'

export default function SignPage() {
  const router = useRouter()
  const signatureRef = useRef<SignatureCanvas>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [packageData, setPackageData] = useState<any>(null)
  const [agreed, setAgreed] = useState(false)
  const [signatureEmpty, setSignatureEmpty] = useState(true)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const loadPackageData = async () => {
      const packageId = sessionStorage.getItem('packageId')
      
      if (!packageId) {
        // No package selected, just show empty state
        setLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('product_packages')
          .select('*')
          .eq('id', packageId)
          .single()

        if (error) throw error

        setPackageData(data)
      } catch (error) {
        console.error('Error loading package:', error)
        // Don't redirect, just show error state
      } finally {
        setLoading(false)
      }
    }

    loadPackageData()
  }, [router])

  const clearSignature = () => {
    signatureRef.current?.clear()
    setSignatureEmpty(true)
  }

  const handleSignatureEnd = () => {
    setSignatureEmpty(signatureRef.current?.isEmpty() ?? true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!agreed) {
      alert('Please agree to the terms and conditions')
      return
    }

    if (signatureEmpty || !signatureRef.current) {
      alert('Please provide your signature')
      return
    }

    setSubmitting(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()
      
      if (!user) {
        alert('Please sign in to continue')
        return
      }

      // Get signature data as base64
      const signatureData = signatureRef.current.toDataURL()

      // Save signature
      const { error: signError } = await supabase
        .from('signatures')
        .insert({
          user_id: user.id,
          package_id: packageData.id,
          signature_data: signatureData
        })

      if (signError) throw signError

      // Update package status
      const { error: updateError } = await supabase
        .from('product_packages')
        .update({ status: 'signed' })
        .eq('id', packageData.id)

      if (updateError) throw updateError

      setSuccess(true)

      // Clear session storage
      sessionStorage.removeItem('assessmentId')
      sessionStorage.removeItem('packageId')
      sessionStorage.removeItem('riskLevel')
      sessionStorage.removeItem('riskScore')

      // Redirect after delay
      setTimeout(() => {
        router.push('/dashboard')
      }, 3000)

    } catch (error) {
      console.error('Error submitting signature:', error)
      alert('There was an error submitting your signature. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading agreement...</p>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="bg-white p-8 rounded-lg shadow-xl max-w-md text-center">
          <div className="mb-4">
            <svg className="w-16 h-16 text-green-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Agreement Signed!</h2>
          <p className="text-gray-600">Your investment package has been successfully activated. Welcome to InAIA Financial!</p>
          <p className="text-sm text-gray-500 mt-4">Redirecting to your dashboard...</p>
        </div>
      </div>
    )
  }

  // No package selected - show call to action
  if (!packageData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white p-8 rounded-lg shadow-xl text-center">
            <div className="mb-6">
              <svg className="w-20 h-20 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h1 className="text-3xl font-bold text-gray-900 mb-3">No Package Selected</h1>
              <p className="text-gray-600 mb-6">
                You need to complete the assessment and select your investment products before signing.
              </p>
              <div className="flex gap-4 justify-center">
                <a
                  href="/assessment"
                  className="bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Start Assessment
                </a>
                <a
                  href="/products"
                  className="bg-gray-200 text-gray-800 py-3 px-6 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Browse Products
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const totalInvestment = packageData?.products?.reduce((sum: number, p: any) => sum + (p.minimumInvestment || 0), 0) || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="container mx-auto max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <Image 
              src="/logo.png" 
              alt="Hidaya 360" 
              width={250} 
              height={100} 
              className="h-20 w-auto mx-auto mb-6"
              priority
            />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Investment Agreement</h1>
          <p className="text-gray-600">Review and sign your investment package agreement</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Agreement Document */}
          <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Investment Package Summary</h2>
            
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Selected Products:</h3>
              <div className="space-y-2">
                {packageData?.products?.map((product: any, index: number) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b">
                    <div>
                      <p className="font-semibold text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-600">{product.type.replace('_', ' ').toUpperCase()}</p>
                    </div>
                    <p className="font-semibold text-gray-900">${product.minimumInvestment?.toLocaleString()}</p>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-4 border-t-2 mt-4">
                <span className="text-xl font-bold">Total Investment:</span>
                <span className="text-2xl font-bold text-primary-600">${totalInvestment.toLocaleString()}</span>
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Terms and Conditions</h3>
              <div className="space-y-2 text-sm text-gray-700 max-h-60 overflow-y-auto">
                <p>By signing this agreement, you acknowledge and agree to the following:</p>
                <ol className="list-decimal list-inside space-y-2 ml-2">
                  <li>You have reviewed and understand the risk profile associated with your selected investments.</li>
                  <li>Past performance does not guarantee future results. All investments carry risk of loss.</li>
                  <li>You have the financial capacity to invest the stated amounts and understand the liquidity constraints.</li>
                  <li>You authorize InAIA Financial to execute transactions on your behalf as outlined in this package.</li>
                  <li>You agree to the fee structure: 1% annual management fee and applicable fund expenses.</li>
                  <li>You understand that you may withdraw or modify your investments subject to terms and conditions.</li>
                  <li>You have received and reviewed all required disclosure documents and prospectuses.</li>
                  <li>This agreement is governed by applicable securities laws and regulations.</li>
                  <li>You consent to electronic delivery of account statements and trade confirmations.</li>
                  <li>You acknowledge that InAIA Financial is a registered investment advisor.</li>
                </ol>
              </div>
            </div>

            {/* Signature Pad */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-3">Electronic Signature</h3>
              <div className="border-2 border-gray-300 rounded-lg overflow-hidden bg-white">
                <SignatureCanvas
                  ref={signatureRef}
                  onEnd={handleSignatureEnd}
                  canvasProps={{
                    className: 'w-full h-48',
                    style: { touchAction: 'none' }
                  }}
                />
              </div>
              <div className="flex justify-between items-center mt-2">
                <p className="text-sm text-gray-600">Sign above using your mouse or touchscreen</p>
                <button
                  type="button"
                  onClick={clearSignature}
                  className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
                >
                  Clear Signature
                </button>
              </div>
            </div>

            {/* Agreement Checkbox */}
            <div className="flex items-start mb-6">
              <input
                type="checkbox"
                id="agree"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500 mt-1"
              />
              <label htmlFor="agree" className="ml-3 text-gray-700">
                I have read, understood, and agree to the terms and conditions outlined in this investment agreement. 
                I confirm that my electronic signature is legally binding and equivalent to my handwritten signature.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!agreed || signatureEmpty || submitting}
              className="w-full bg-primary-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {submitting ? 'Processing...' : 'Sign and Activate Investment Package'}
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              By clicking the button above, you are electronically signing this agreement on {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
