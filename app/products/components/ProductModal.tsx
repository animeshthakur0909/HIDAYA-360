'use client'

import Image from 'next/image'
import { ProductWithLogo, RiskLevel, PerformanceData } from '../types'
import { getRiskBadgeColor } from '../utils'
import PerformanceChart from './PerformanceChart'

interface ProductModalProps {
  product: ProductWithLogo
  isSelected: boolean
  performanceData: PerformanceData[]
  loadingPerformance: boolean
  onClose: () => void
  onToggleSelection: () => void
}

export default function ProductModal({
  product,
  isSelected,
  performanceData,
  loadingPerformance,
  onClose,
  onToggleSelection
}: ProductModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-4">
              {product.logo_url && (
                <Image
                  src={product.logo_url}
                  alt={product.name}
                  width={64}
                  height={64}
                  className="rounded-lg"
                />
              )}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
                {product.product_code && (
                  <p className="text-sm text-gray-500">{product.product_code}</p>
                )}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Asset Class</h3>
              <p className="text-gray-900 capitalize">{product.type.replace('_', ' ')}</p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Description</h3>
              <p className="text-gray-900">{product.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-1">Expected Return</h3>
                <p className="text-gray-900">{product.expectedReturn}</p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-1">Risk Level</h3>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getRiskBadgeColor(product.riskLevel as RiskLevel)}`}>
                  {product.riskLevel.charAt(0).toUpperCase() + product.riskLevel.slice(1).replace('-', ' ')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-1">Category</h3>
                <p className="text-gray-900 capitalize">
                  {product.asset_class ? product.asset_class.replace('_', ' ') : 'N/A'}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-1">Islamic Compliance</h3>
                <div className="flex items-center gap-2">
                  {product.is_islamic_compliant ? (
                    <>
                      <svg className="w-5 h-5 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-emerald-700 font-semibold">Shariah Compliant</span>
                    </>
                  ) : (
                    <span className="text-gray-500">No</span>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-1">Minimum Investment</h3>
              <p className="text-gray-900 text-lg font-semibold">
                ${product.minimumInvestment.toLocaleString()}
              </p>
            </div>

            {/* Tags Section */}
            {product.tags && product.tags.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Suitable For</h3>
                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag: any) => (
                    <span
                      key={tag.id}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium bg-primary-50 text-primary-700 border border-primary-200"
                      title={tag.description}
                    >
                      {tag.display_name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* 12-Month Performance Chart */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">12-Month Price History</h3>
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <PerformanceChart
                  performanceData={performanceData}
                  loading={loadingPerformance}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={onToggleSelection}
              className={`flex-1 py-3 rounded-lg font-medium ${
                isSelected
                  ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  : 'bg-sky-600 text-white hover:bg-sky-700'
              }`}
            >
              {isSelected ? 'Remove from Selection' : 'Add to Selection'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
