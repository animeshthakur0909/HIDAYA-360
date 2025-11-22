'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase/client'
import { 
  profilingSteps, 
  profilingSchema, 
  type ProfilingFormData 
} from '@/lib/profiling'
import { FormLayout, StepIndicator, StepCard } from '@/components/multi-step-form'

export default function ProfileAssessmentPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const {
    register,
    control,
    trigger,
    handleSubmit,
    formState: { errors }
  } = useForm<ProfilingFormData>({
    resolver: zodResolver(profilingSchema),
    mode: 'onChange'
  })

  const totalSteps = profilingSteps.length
  const currentStepData = profilingSteps[currentStep - 1]

  const handleNext = async () => {
    const currentFields = currentStepData.fields.map(f => f.name)
    const isStepValid = await trigger(currentFields)
    
    if (isStepValid) {
      if (currentStep < totalSteps) {
        setCurrentStep(currentStep + 1)
      } else {
        handleSubmit(onSubmit)()
      }
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const onSubmit = async (data: ProfilingFormData) => {
    setLoading(true)

    try {
      // Store in sessionStorage
      sessionStorage.setItem('userProfile', JSON.stringify(data))

      // Try to save to database if user is authenticated
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          const { error } = await supabase
            .from('user_profiles')
            .upsert({
              user_id: user.id,
              ...data,
              updated_at: new Date().toISOString()
            })

          if (error) throw error
        }
      } catch (dbError) {
        console.log('Database operation failed or user not authenticated', dbError)
      }

      // Redirect to profile page
      router.push('/profile')
    } catch (error) {
      console.error('Error processing assessment:', error)
      alert('There was an error processing your assessment. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <FormLayout title="Investment Profile" subtitle="Tell us about yourself to get started">
      <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
      
      <form onSubmit={(e) => e.preventDefault()}>
        <StepCard
          step={currentStepData}
          register={register}
          control={control}
          errors={errors}
        />

        <div className="flex justify-between mt-8">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentStep === 1}
            className="px-6 py-3 border-2 border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={loading}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : currentStep === totalSteps ? 'Complete Profile' : 'Next'}
          </button>
        </div>
      </form>

      {/* Progress text */}
      <div className="mt-6 text-center text-sm text-gray-600">
        {Math.round((currentStep / totalSteps) * 100)}% Complete
      </div>
    </FormLayout>
  )
}
