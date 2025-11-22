'use client'

import Image from 'next/image'
import { ProductWithLogo } from '../types'

interface ProductCardProps {
  product: ProductWithLogo
  isSelected: boolean
  onToggleSelection: (id: string) => void
  onViewDetails: (product: ProductWithLogo) => void
}

const getRiskColor = (risk: string) => {
  const riskLower = risk.toLowerCase()
  if (riskLower.includes('ultra-conservative') || riskLower === 'low') return 'text-green-600 bg-green-50'
  if (riskLower.includes('conservative') || riskLower === 'below-average') return 'text-green-500 bg-green-50'
  if (riskLower === 'moderate' || riskLower === 'medium') return 'text-yellow-600 bg-yellow-50'
  if (riskLower.includes('aggressive') || riskLower === 'above-average') return 'text-orange-600 bg-orange-50'
  if (riskLower.includes('ultra-aggressive') || riskLower === 'high') return 'text-red-600 bg-red-50'
  return 'text-gray-600 bg-gray-50'
}

const formatRiskLevel = (risk: string) => {
  return risk.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const formatAssetClass = (assetClass?: string) => {
  if (!assetClass) return 'N/A'
  return assetClass.split('_').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

export default function ProductCard({
  product,
  isSelected,
  onToggleSelection,
  onViewDetails
}: ProductCardProps) {
  return (
    <div
      className={`bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 border-2 overflow-hidden ${
        isSelected
          ? 'border-primary-600 ring-2 ring-primary-200'
          : 'border-gray-200 hover:border-primary-300'
      }`}
    >
      {/* Header with Logo and Selection */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 p-4 border-b border-primary-200">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3 flex-1">
            {product.logo_url && (
              <div className="bg-white p-2 rounded-lg shadow-sm">
                <Image
                  src={product.logo_url}
                  alt={product.name}
                  width={48}
                  height={48}
                  className="rounded-md"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-gray-900 mb-1 truncate" title={product.name}>
                {product.name}
              </h3>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-white text-gray-700 border border-gray-300">
                  {product.type.replace('_', ' ').toUpperCase()}
                </span>
                {product.product_code && (
                  <span className="text-xs text-gray-600 font-mono">
                    {product.product_code}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggleSelection(product.id)
            }}
            className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-all ml-2 ${
              isSelected
                ? 'bg-primary-600 border-primary-600 scale-110'
                : 'bg-white border-gray-300 hover:border-primary-400 hover:scale-105'
            }`}
          >
            {isSelected && (
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Description */}
        <p className="text-gray-700 text-sm leading-relaxed mb-4 line-clamp-2">
          {product.description}
        </p>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1 font-medium">Expected Return</div>
            <div className="text-sm font-bold text-green-600">{product.expectedReturn}</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-xs text-gray-500 mb-1 font-medium">Min. Investment</div>
            <div className="text-sm font-bold text-gray-900">
              ${product.minimumInvestment.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="space-y-2 mb-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600 font-medium">Asset Class:</span>
            <span className="text-gray-900 font-semibold">
              {formatAssetClass(product.asset_class)}
            </span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-gray-600 font-medium">Risk Level:</span>
            <span className={`px-2 py-1 rounded-md text-xs font-bold ${getRiskColor(product.riskLevel)}`}>
              {formatRiskLevel(product.riskLevel)}
            </span>
          </div>
          {product.is_islamic_compliant && (
            <div className="flex items-center gap-2 text-sm">
              <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="text-emerald-700 font-semibold text-xs">Shariah Compliant</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="mb-4">
            <div className="text-xs text-gray-500 font-medium mb-2">Suitable For:</div>
            <div className="flex flex-wrap gap-1.5">
              {product.tags.map((tag: any) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-primary-50 text-primary-700 border border-primary-200"
                  title={tag.description}
                >
                  {tag.display_name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* View Details Button */}
        <button
          onClick={(e) => {
            e.stopPropagation()
            onViewDetails(product)
          }}
          className="w-full py-2.5 px-4 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-lg text-sm font-semibold transition-all shadow-sm hover:shadow-md"
        >
          View Details
        </button>
      </div>
    </div>
  )
}
