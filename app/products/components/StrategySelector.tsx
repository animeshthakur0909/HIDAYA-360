'use client'

import React, { useState, useMemo } from 'react'

type AssetClass = 'Stocks' | 'ETFs' | 'Bonds' | 'CryptoNFTs' | 'Options' | 'Metals' | 'Gold' | 'ESG' | 'REITs' | 'HedgeFunds' | 'FX'

const ASSET_COLORS: Record<AssetClass, string> = {
  Stocks: '#3B82F6',
  ETFs: '#60A5FA',
  Bonds: '#10B981',
  CryptoNFTs: '#8B5CF6',
  Options: '#F59E0B',
  Metals: '#64748B',
  Gold: '#EAB308',
  ESG: '#22C55E',
  REITs: '#EC4899',
  HedgeFunds: '#6366F1',
  FX: '#EF4444',
}

const ASSET_LABELS: Record<AssetClass, string> = {
  Stocks: 'Stocks',
  ETFs: 'ETFs',
  Bonds: 'Bonds',
  CryptoNFTs: 'Crypto & NFTs',
  Options: 'Options',
  Metals: 'Metals',
  Gold: 'Gold',
  ESG: 'ESG',
  REITs: 'REITs',
  HedgeFunds: 'Hedge Funds',
  FX: 'FX',
}

const ALLOCATION_TABLE = {
  risk: {
    'high': { Stocks: 40, ETFs: 20, Bonds: 5, CryptoNFTs: 10, Options: 10, Metals: 4, Gold: 3, ESG: 3, REITs: 2, HedgeFunds: 1, FX: 2 },
    'above-average': { Stocks: 35, ETFs: 25, Bonds: 10, CryptoNFTs: 7, Options: 5, Metals: 4, Gold: 5, ESG: 4, REITs: 3, HedgeFunds: 1, FX: 1 },
    'moderate': { Stocks: 25, ETFs: 25, Bonds: 20, CryptoNFTs: 3, Options: 2, Metals: 4, Gold: 5, ESG: 6, REITs: 5, HedgeFunds: 3, FX: 2 },
    'below-average': { Stocks: 15, ETFs: 20, Bonds: 40, CryptoNFTs: 1, Options: 1, Metals: 3, Gold: 8, ESG: 5, REITs: 5, HedgeFunds: 7, FX: 5 },
    'low': { Stocks: 5, ETFs: 10, Bonds: 55, CryptoNFTs: 0, Options: 0, Metals: 2, Gold: 10, ESG: 3, REITs: 5, HedgeFunds: 5, FX: 5 },
  },
  time: {
    'SHORT_TERM': { Stocks: 2, ETFs: 3, Bonds: 50, CryptoNFTs: 0, Options: 0, Metals: 2, Gold: 5, ESG: 0, REITs: 0, HedgeFunds: 0, FX: 38 },
    'MEDIUM_TERM': { Stocks: 10, ETFs: 15, Bonds: 40, CryptoNFTs: 1, Options: 2, Metals: 4, Gold: 5, ESG: 5, REITs: 10, HedgeFunds: 3, FX: 5 },
    'LONG_TERM': { Stocks: 35, ETFs: 25, Bonds: 15, CryptoNFTs: 5, Options: 5, Metals: 4, Gold: 4, ESG: 5, REITs: 5, HedgeFunds: 1, FX: 1 },
  },
  income: {
    'HNWI': { Stocks: 10, ETFs: 10, Bonds: 45, CryptoNFTs: 0, Options: 3, Metals: 4, Gold: 5, ESG: 5, REITs: 10, HedgeFunds: 6, FX: 2 },
    'MODERATE_INCOME': { Stocks: 20, ETFs: 20, Bonds: 35, CryptoNFTs: 1, Options: 3, Metals: 4, Gold: 5, ESG: 6, REITs: 4, HedgeFunds: 1, FX: 1 },
    'LOW_ZERO_INCOME': { Stocks: 40, ETFs: 25, Bonds: 10, CryptoNFTs: 7, Options: 7, Metals: 3, Gold: 3, ESG: 3, REITs: 1, HedgeFunds: 0, FX: 1 },
  },
  life: {
    'EARLY_CAREER': { Stocks: 35, ETFs: 25, Bonds: 15, CryptoNFTs: 5, Options: 5, Metals: 3, Gold: 2, ESG: 5, REITs: 3, HedgeFunds: 1, FX: 1 },
    'MID_CAREER': { Stocks: 25, ETFs: 25, Bonds: 25, CryptoNFTs: 3, Options: 3, Metals: 4, Gold: 5, ESG: 5, REITs: 3, HedgeFunds: 1, FX: 1 },
    'RETIRING': { Stocks: 10, ETFs: 15, Bonds: 45, CryptoNFTs: 0, Options: 2, Metals: 6, Gold: 10, ESG: 3, REITs: 4, HedgeFunds: 3, FX: 2 },
  }
}

interface StrategySelectorProps {
  selectedStrategy: string | null
  onSelectStrategy: (strategyId: string) => void
  riskLevel?: string | null
  timeHorizon?: string
  incomeNeed?: string
  lifeStage?: string
}

const MiniPieChart = ({ allocation }: { allocation: Record<AssetClass, number> }) => {
  const entries = Object.entries(allocation)
    .filter(([_, value]) => value > 0)
    .sort(([_, a], [__, b]) => b - a)

  let cumulativePercent = 0
  const paths = entries.map(([key, value]) => {
    const startPercent = cumulativePercent
    const endPercent = cumulativePercent + value
    cumulativePercent = endPercent

    const x1 = Math.cos(2 * Math.PI * (startPercent / 100))
    const y1 = Math.sin(2 * Math.PI * (startPercent / 100))
    const x2 = Math.cos(2 * Math.PI * (endPercent / 100))
    const y2 = Math.sin(2 * Math.PI * (endPercent / 100))

    const largeArcFlag = value > 50 ? 1 : 0

    const pathData = [
      `M 0 0`,
      `L ${x1} ${y1}`,
      `A 1 1 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `Z`
    ].join(' ')

    return {
      path: pathData,
      color: ASSET_COLORS[key as AssetClass],
      name: key,
      value
    }
  })

  return (
    <svg viewBox="-1.1 -1.1 2.2 2.2" className="w-full h-full transform -rotate-90">
      {paths.map((slice, i) => (
        <path
          key={i}
          d={slice.path}
          fill={slice.color}
          stroke="white"
          strokeWidth="0.02"
        />
      ))}
    </svg>
  )
}

export default function StrategySelector({ selectedStrategy, onSelectStrategy, riskLevel, timeHorizon, incomeNeed, lifeStage }: StrategySelectorProps) {
  const [showLegend, setShowLegend] = useState(false)
  const [hoveredStrategy, setHoveredStrategy] = useState<string | null>(null)

  // Generate strategies based on user profile
  const strategies = useMemo(() => {
    const baseStrategies = [
      {
        id: 'risk',
        name: 'Risk-Based',
        description: 'Allocation based on your risk tolerance',
        allocation: riskLevel && ALLOCATION_TABLE.risk[riskLevel as keyof typeof ALLOCATION_TABLE.risk] 
          ? ALLOCATION_TABLE.risk[riskLevel as keyof typeof ALLOCATION_TABLE.risk]
          : { Stocks: 25, ETFs: 25, Bonds: 20, CryptoNFTs: 3, Options: 2, Metals: 4, Gold: 5, ESG: 6, REITs: 5, HedgeFunds: 3, FX: 2 }
      },
      {
        id: 'time',
        name: 'Time-Based',
        description: 'Allocation based on your investment horizon',
        allocation: timeHorizon && ALLOCATION_TABLE.time[timeHorizon as keyof typeof ALLOCATION_TABLE.time]
          ? ALLOCATION_TABLE.time[timeHorizon as keyof typeof ALLOCATION_TABLE.time]
          : { Stocks: 35, ETFs: 25, Bonds: 15, CryptoNFTs: 5, Options: 5, Metals: 4, Gold: 4, ESG: 5, REITs: 5, HedgeFunds: 1, FX: 1 }
      },
      {
        id: 'income',
        name: 'Income-Based',
        description: 'Allocation based on your income needs',
        allocation: incomeNeed && ALLOCATION_TABLE.income[incomeNeed as keyof typeof ALLOCATION_TABLE.income]
          ? ALLOCATION_TABLE.income[incomeNeed as keyof typeof ALLOCATION_TABLE.income]
          : { Stocks: 20, ETFs: 20, Bonds: 35, CryptoNFTs: 1, Options: 3, Metals: 4, Gold: 5, ESG: 6, REITs: 4, HedgeFunds: 1, FX: 1 }
      },
      {
        id: 'life',
        name: 'Life Stage-Based',
        description: 'Allocation based on your life stage',
        allocation: lifeStage && ALLOCATION_TABLE.life[lifeStage as keyof typeof ALLOCATION_TABLE.life]
          ? ALLOCATION_TABLE.life[lifeStage as keyof typeof ALLOCATION_TABLE.life]
          : { Stocks: 25, ETFs: 25, Bonds: 25, CryptoNFTs: 3, Options: 3, Metals: 4, Gold: 5, ESG: 5, REITs: 3, HedgeFunds: 1, FX: 1 }
      }
    ]
    return baseStrategies
  }, [riskLevel, timeHorizon, incomeNeed, lifeStage])

  const getLegendData = () => {
    if (hoveredStrategy) {
      const strategy = strategies.find(s => s.id === hoveredStrategy)
      if (strategy) {
        return Object.entries(strategy.allocation)
          .filter(([_, value]) => value > 0)
          .sort(([_, a], [__, b]) => b - a)
          .map(([key, value]) => ({
            name: key as AssetClass,
            value
          }))
      }
    }
    // Default: show all asset classes
    return (Object.keys(ASSET_LABELS) as AssetClass[]).map(key => ({
      name: key,
      value: 0
    }))
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Select Investment Strategy</h2>
          <p className="text-gray-600">Choose a strategy to see recommended products matching that allocation</p>
        </div>
        
        {/* Legend Button */}
        <div className="relative">
          <button
            onClick={() => setShowLegend(!showLegend)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium text-gray-700"
            title="View chart legend"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Legend
          </button>
          
          {/* Legend Dropdown */}
          {showLegend && (
            <div className="absolute right-0 top-12 z-20 bg-white rounded-lg shadow-xl border-2 border-gray-200 p-4 w-80">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900">
                  {hoveredStrategy ? `${strategies.find(s => s.id === hoveredStrategy)?.name} Allocation` : 'Asset Class Legend'}
                </h3>
                <button
                  onClick={() => setShowLegend(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {getLegendData().map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2 flex-1">
                      <div
                        className="w-4 h-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: ASSET_COLORS[item.name] }}
                      />
                      <span className="text-gray-700 font-medium">{ASSET_LABELS[item.name]}</span>
                    </div>
                    {hoveredStrategy && item.value > 0 && (
                      <span className="text-gray-900 font-semibold">{item.value}%</span>
                    )}
                  </div>
                ))}
              </div>
              {!hoveredStrategy && (
                <p className="text-xs text-gray-500 mt-3 pt-3 border-t">
                  Hover over a strategy card to see its allocation percentages
                </p>
              )}
            </div>
          )}
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {strategies.map((strategy) => (
          <button
            key={strategy.id}
            onClick={() => onSelectStrategy(strategy.id)}
            onMouseEnter={() => setHoveredStrategy(strategy.id)}
            onMouseLeave={() => setHoveredStrategy(null)}
            className={`relative p-4 rounded-lg border-2 transition-all hover:shadow-md ${
              selectedStrategy === strategy.id
                ? 'border-primary-600 bg-primary-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-primary-300'
            }`}
          >
            {selectedStrategy === strategy.id && (
              <div className="absolute top-2 right-2 w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
            
            <div className="w-32 h-32 mx-auto mb-3">
              <MiniPieChart allocation={strategy.allocation} />
            </div>
            
            <h3 className="font-semibold text-gray-900 mb-1">{strategy.name}</h3>
            <p className="text-xs text-gray-600">{strategy.description}</p>
            
            <div className="mt-3 flex flex-wrap gap-1 justify-center">
              {Object.entries(strategy.allocation)
                .filter(([_, value]) => (value as number) >= 10)
                .sort(([_, a], [__, b]) => (b as number) - (a as number))
                .slice(0, 3)
                .map(([key, value]) => (
                  <span key={key} className="text-xs bg-gray-100 px-2 py-0.5 rounded">
                    {key}: {value}%
                  </span>
                ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
