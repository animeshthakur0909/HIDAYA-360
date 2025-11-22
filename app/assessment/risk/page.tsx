'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { supabase } from '@/lib/supabase/client'
import { 
  riskToleranceQuestions, 
  riskAssessmentSchema, 
  calculateRiskScore,
  type RiskAssessmentFormData 
} from '@/lib/risk-assessment'
import { FormLayout, StepIndicator, QuestionCard } from '@/components/multi-step-form'

export default function RiskAssessmentPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors }
  } = useForm<RiskAssessmentFormData>({
    resolver: zodResolver(riskAssessmentSchema),
    mode: 'onChange'
  })

  const totalSteps = riskToleranceQuestions.length
  const currentQuestion = riskToleranceQuestions[currentStep - 1]
  const currentFieldName = `q${currentStep}` as keyof RiskAssessmentFormData
  const currentValue = watch(currentFieldName)

  const handleNext = () => {
    if (currentValue !== undefined) {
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

  const onSubmit = async (data: RiskAssessmentFormData) => {
    setLoading(true)

    try {
      const { score, level } = calculateRiskScore(data)

      // Store in sessionStorage first
      sessionStorage.setItem('riskLevel', level)
      sessionStorage.setItem('riskScore', score.toString())

      // Try to save to database if user is authenticated
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          const { data: assessment, error } = await supabase
            .from('risk_assessments')
            .insert({
              user_id: user.id,
              answers: data,
              risk_score: score,
              risk_level: level
            })
            .select()
            .single()

          if (!error && assessment) {
            sessionStorage.setItem('assessmentId', assessment.id)
          }
        }
      } catch (dbError) {
        console.log('Database not available, using sessionStorage only')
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
    <FormLayout title="Risk Assessment" subtitle="Understand your risk tolerance">
      <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
      
      <form onSubmit={handleSubmit(onSubmit)}>
        <QuestionCard
          question={currentQuestion.question}
          options={currentQuestion.options}
          selectedValue={currentValue}
          onSelect={(value) => setValue(currentFieldName, value, { shouldValidate: true })}
        />

        {errors[currentFieldName] && (
          <p className="text-red-600 text-sm mt-2">Please select an answer</p>
        )}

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
            disabled={currentValue === undefined || loading}
            className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : currentStep === totalSteps ? 'Complete Assessment' : 'Next'}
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
