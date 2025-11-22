'use client'

import { ReactNode } from 'react'
import { UseFormRegister, FieldErrors, Control, Controller } from 'react-hook-form'
import { ProfilingStep, ProfilingFormData } from '@/lib/profiling'

interface StepIndicatorProps {
  currentStep: number
  totalSteps: number
}

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-2">
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
          <div key={step} className="flex items-center flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                step <= currentStep
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {step}
            </div>
            {step < totalSteps && (
              <div
                className={`flex-1 h-1 mx-2 transition-colors ${
                  step < currentStep ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>
      <p className="text-sm text-gray-600 text-center">
        Step {currentStep} of {totalSteps}
      </p>
    </div>
  )
}

interface StepCardProps {
  step: ProfilingStep
  register: UseFormRegister<ProfilingFormData>
  control: Control<ProfilingFormData>
  errors: FieldErrors<ProfilingFormData>
}

export function StepCard({ step, register, control, errors }: StepCardProps) {
  return (
    <div className="bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">{step.title}</h2>
      {step.description && (
        <p className="text-gray-600 mb-6">{step.description}</p>
      )}
      
      <div className="space-y-6">
        {step.fields.map((field) => (
          <div key={field.name} className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              {field.label}
            </label>
            
            {field.type === 'text' || field.type === 'email' || field.type === 'tel' ? (
              <input
                type={field.type}
                placeholder={field.placeholder}
                {...register(field.name)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            ) : field.type === 'number' ? (
              <input
                type="number"
                step="0.01"
                placeholder={field.placeholder}
                {...register(field.name, { valueAsNumber: true })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            ) : field.type === 'radio' || field.type === 'boolean' ? (
              <Controller
                name={field.name}
                control={control}
                render={({ field: { onChange, value } }) => (
                  <div className="space-y-2">
                    {field.options?.map((option) => (
                      <label
                        key={String(option.value)}
                        className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${
                          value === option.value
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          value={String(option.value)}
                          checked={value === option.value}
                          onChange={() => onChange(option.value)}
                          className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                        />
                        <span className="ml-3 text-gray-700">{option.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              />
            ) : null}

            {errors[field.name] && (
              <p className="text-sm text-red-600">{errors[field.name]?.message}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

interface QuestionCardProps {
  question: string
  options: { value: number; label: string }[]
  selectedValue?: number
  onSelect: (value: number) => void
}

export function QuestionCard({ question, options, selectedValue, onSelect }: QuestionCardProps) {
  return (
    <div className="bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">{question}</h2>
      <div className="space-y-3">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelect(option.value)}
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              selectedValue === option.value
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
            }`}
          >
            <div className="flex items-start">
              <div
                className={`w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 mr-3 flex items-center justify-center ${
                  selectedValue === option.value
                    ? 'border-primary-600'
                    : 'border-gray-300'
                }`}
              >
                {selectedValue === option.value && (
                  <div className="w-3 h-3 rounded-full bg-primary-600" />
                )}
              </div>
              <span className="text-gray-700">{option.label}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

interface FormLayoutProps {
  children: ReactNode
  title?: string
  subtitle?: string
}

export function FormLayout({ 
  children, 
  title = "Investment Profiling", 
  subtitle = "Help us tailor your investment experience" 
}: FormLayoutProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{title}</h1>
          <p className="text-gray-600">{subtitle}</p>
        </div>
        {children}
      </div>
    </div>
  )
}
