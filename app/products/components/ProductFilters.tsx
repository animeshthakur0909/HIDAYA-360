'use client'

import { RiskLevel, ProductType } from '../types'

interface ProductFiltersProps {
  selectedRiskLevels: RiskLevel[]
  selectedType: ProductType
  minInvestment: number
  maxInvestment: number
  filteredCount: number
  islamicOnly: boolean
  onToggleRiskLevel: (level: RiskLevel) => void
  onTypeChange: (type: ProductType) => void
  onMinInvestmentChange: (value: number) => void
  onMaxInvestmentChange: (value: number) => void
  onIslamicOnlyChange: (value: boolean) => void
  onClearFilters: () => void
}

export default function ProductFilters({
  selectedRiskLevels,
  selectedType,
  minInvestment,
  maxInvestment,
  filteredCount,
  islamicOnly,
  onToggleRiskLevel,
  onTypeChange,
  onMinInvestmentChange,
  onMaxInvestmentChange,
  onIslamicOnlyChange,
  onClearFilters
}: ProductFiltersProps) {
  return (
    <div className="bg-white p-6 rounded-lg shadow-lg sticky top-20">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-900">Filters</h2>
        <button
          onClick={onClearFilters}
          className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
        >
          Clear All
        </button>
      </div>

      {/* Risk Level Filter */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Risk Profile</h3>
        <div className="space-y-2">
          {(['low', 'below-average', 'moderate', 'above-average', 'high'] as RiskLevel[]).map(level => (
            <label key={level} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedRiskLevels.includes(level)}
                onChange={() => onToggleRiskLevel(level)}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm text-gray-700 capitalize">
                {level.replace('-', ' ')}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Asset Class Filter */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Asset Class</h3>
        <select
          value={selectedType}
          onChange={(e) => onTypeChange(e.target.value as ProductType)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
        >
          <option value="all">All Asset Classes</option>
          <option value="stock">Stocks</option>
          <option value="etf">ETFs</option>
          <option value="bond">Bonds</option>
          <option value="crypto">Crypto & NFTs</option>
          <option value="options">Options</option>
          <option value="metals">Metals</option>
          <option value="gold">Gold</option>
          <option value="esg">ESG</option>
          <option value="reits">REITs</option>
          <option value="hedge_fund">Hedge Funds</option>
          <option value="fx">FX</option>
        </select>
      </div>

      {/* Islamic Compliant Filter */}
      <div className="mb-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={islamicOnly}
            onChange={(e) => onIslamicOnlyChange(e.target.checked)}
            className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
          />
          <span className="text-sm font-semibold text-gray-700">
            Islamic Compliant Only
          </span>
        </label>
        <p className="text-xs text-gray-500 mt-1 ml-6">
          Show only Shariah-compliant products
        </p>
      </div>

      {/* Investment Range Filter */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Investment Range</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Minimum</label>
            <input
              type="number"
              value={minInvestment}
              onChange={(e) => onMinInvestmentChange(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
              placeholder="$0"
              min="0"
            />
          </div>
          <div>
            <label className="text-xs text-gray-600 mb-1 block">Maximum</label>
            <input
              type="number"
              value={maxInvestment}
              onChange={(e) => onMaxInvestmentChange(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
              placeholder="$100,000"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="pt-4 border-t">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{filteredCount}</span> products match your criteria
        </p>
      </div>
    </div>
  )
}
