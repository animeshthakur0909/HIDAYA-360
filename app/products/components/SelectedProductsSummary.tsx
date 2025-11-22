'use client'

import { ProductWithLogo } from '../types'

interface SelectedProductsSummaryProps {
  selectedProducts: Set<string>
  allProducts: ProductWithLogo[]
  saving: boolean
  onContinue: () => void
}

export default function SelectedProductsSummary({
  selectedProducts,
  allProducts,
  saving,
  onContinue
}: SelectedProductsSummaryProps) {
  if (selectedProducts.size === 0) return null

  const selectedItems = allProducts.filter(p => selectedProducts.has(p.id))
  const totalInvestment = selectedItems.reduce((sum, p) => sum + p.minimumInvestment, 0)

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg sticky bottom-4">
      <h3 className="text-xl font-bold text-gray-900 mb-4">
        Selected Products ({selectedProducts.size})
      </h3>
      <div className="max-h-40 overflow-y-auto mb-4">
        <ul className="space-y-2">
          {selectedItems.map(product => (
            <li key={product.id} className="flex justify-between items-center text-sm">
              <span className="text-gray-700">{product.name}</span>
              <span className="text-gray-600">${product.minimumInvestment.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t pt-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg font-semibold">Total Minimum Investment:</span>
          <span className="text-2xl font-bold text-primary-600">
            ${totalInvestment.toLocaleString()}
          </span>
        </div>
        <button
          onClick={onContinue}
          disabled={saving}
          className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {saving ? 'Processing...' : 'Continue to Sign Agreement'}
        </button>
      </div>
    </div>
  )
}
