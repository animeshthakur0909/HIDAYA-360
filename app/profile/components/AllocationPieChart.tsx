'use client'

import React, { useMemo } from 'react'

type AssetClass = 'Stocks' | 'ETFs' | 'Bonds' | 'CryptoNFTs' | 'Options' | 'Metals' | 'Gold' | 'ESG' | 'REITs' | 'HedgeFunds' | 'FX'

const ASSET_COLORS: Record<AssetClass, string> = {
  Stocks: '#3B82F6', // blue-500
  ETFs: '#60A5FA', // blue-400
  Bonds: '#10B981', // emerald-500
  CryptoNFTs: '#8B5CF6', // violet-500
  Options: '#F59E0B', // amber-500
  Metals: '#64748B', // slate-500
  Gold: '#EAB308', // yellow-500
  ESG: '#22C55E', // green-500
  REITs: '#EC4899', // pink-500
  HedgeFunds: '#6366F1', // indigo-500
  FX: '#EF4444', // red-500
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

interface AllocationPieChartProps {
  riskLevel: string | null
  timeHorizon: string
  incomeNeed: string
  lifeStage: string
}

export function AllocationPieChart({ riskLevel, timeHorizon, incomeNeed, lifeStage }: AllocationPieChartProps) {
  const allocation = useMemo(() => {
    const counts: Record<AssetClass, number> = {
      Stocks: 0, ETFs: 0, Bonds: 0, CryptoNFTs: 0, Options: 0, Metals: 0, Gold: 0, ESG: 0, REITs: 0, HedgeFunds: 0, FX: 0
    }
    let validInputs = 0

    if (riskLevel && ALLOCATION_TABLE.risk[riskLevel as keyof typeof ALLOCATION_TABLE.risk]) {
      const riskAlloc = ALLOCATION_TABLE.risk[riskLevel as keyof typeof ALLOCATION_TABLE.risk]
      Object.keys(riskAlloc).forEach(key => {
        counts[key as AssetClass] += riskAlloc[key as AssetClass]
      })
      validInputs++
    }

    if (timeHorizon && ALLOCATION_TABLE.time[timeHorizon as keyof typeof ALLOCATION_TABLE.time]) {
      const timeAlloc = ALLOCATION_TABLE.time[timeHorizon as keyof typeof ALLOCATION_TABLE.time]
      Object.keys(timeAlloc).forEach(key => {
        counts[key as AssetClass] += timeAlloc[key as AssetClass]
      })
      validInputs++
    }

    if (incomeNeed && ALLOCATION_TABLE.income[incomeNeed as keyof typeof ALLOCATION_TABLE.income]) {
      const incomeAlloc = ALLOCATION_TABLE.income[incomeNeed as keyof typeof ALLOCATION_TABLE.income]
      Object.keys(incomeAlloc).forEach(key => {
        counts[key as AssetClass] += incomeAlloc[key as AssetClass]
      })
      validInputs++
    }

    if (lifeStage && ALLOCATION_TABLE.life[lifeStage as keyof typeof ALLOCATION_TABLE.life]) {
      const lifeAlloc = ALLOCATION_TABLE.life[lifeStage as keyof typeof ALLOCATION_TABLE.life]
      Object.keys(lifeAlloc).forEach(key => {
        counts[key as AssetClass] += lifeAlloc[key as AssetClass]
      })
      validInputs++
    }

    if (validInputs === 0) return []

    return Object.entries(counts)
      .map(([key, value]) => ({
        name: key as AssetClass,
        value: value / validInputs
      }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value)
  }, [riskLevel, timeHorizon, incomeNeed, lifeStage])

  if (allocation.length === 0) {
    return <div className="text-center text-gray-500">Insufficient data for allocation chart</div>
  }

  // Calculate SVG paths
  let cumulativePercent = 0
  const paths = allocation.map((slice, i) => {
    const startPercent = cumulativePercent
    const endPercent = cumulativePercent + slice.value
    cumulativePercent = endPercent

    const x1 = Math.cos(2 * Math.PI * (startPercent / 100))
    const y1 = Math.sin(2 * Math.PI * (startPercent / 100))
    const x2 = Math.cos(2 * Math.PI * (endPercent / 100))
    const y2 = Math.sin(2 * Math.PI * (endPercent / 100))

    const largeArcFlag = slice.value > 50 ? 1 : 0

    const pathData = [
      `M 0 0`,
      `L ${x1} ${y1}`,
      `A 1 1 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `Z`
    ].join(' ')

    return {
      path: pathData,
      color: ASSET_COLORS[slice.name],
      name: slice.name,
      value: slice.value
    }
  })

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-8 p-4 bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="relative w-64 h-64">
        <svg viewBox="-1.1 -1.1 2.2 2.2" className="w-full h-full transform -rotate-90">
          {paths.map((slice, i) => (
            <path
              key={slice.name}
              d={slice.path}
              fill={slice.color}
              stroke="white"
              strokeWidth="0.02"
            />
          ))}
        </svg>
      </div>
      
      <div className="flex flex-col gap-2 min-w-[200px]">
        <h3 className="font-semibold text-gray-900 mb-2">Recommended Allocation</h3>
        {allocation.map((item) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: ASSET_COLORS[item.name] }}
              />
              <span className="text-gray-600">{ASSET_LABELS[item.name]}</span>
            </div>
            <span className="font-medium text-gray-900">{item.value.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
