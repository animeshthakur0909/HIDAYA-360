'use client'

import { PerformanceData } from '../types'

interface PerformanceChartProps {
  performanceData: PerformanceData[]
  loading: boolean
}

export default function PerformanceChart({ performanceData, loading }: PerformanceChartProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (performanceData.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
        No performance data available
      </div>
    )
  }

  const minValue = Math.min(...performanceData.map(d => d.value))
  const maxValue = Math.max(...performanceData.map(d => d.value))
  const range = maxValue - minValue || 1

  const points = performanceData.map((data, i) => {
    const x = (i / (performanceData.length - 1)) * 100
    const y = ((maxValue - data.value) / range) * 100
    return { x, y, data }
  })

  const linePoints = points.map(p => `${p.x},${p.y}`).join(' ')
  const areaPoints = `0,100 ${linePoints} 100,100`

  return (
    <>
      {/* Chart Area */}
      <div className="relative h-64 mb-4">
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-10 w-16 flex flex-col justify-between text-xs text-gray-500">
          {[...Array(6)].map((_, i) => {
            const value = maxValue - (range * i / 5)
            return (
              <div key={i} className="text-right pr-2">
                ${value.toFixed(0)}
              </div>
            )
          })}
        </div>

        {/* Grid lines */}
        <div className="absolute left-16 right-0 top-0 bottom-10">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-full border-t border-gray-100"
              style={{ top: `${(i / 5) * 100}%` }}
            />
          ))}
        </div>

        {/* Line Chart with Points */}
        <div className="absolute left-16 right-0 top-0 bottom-10">
          {/* SVG Line and Area */}
          <svg className="w-full h-full absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            <polyline points={areaPoints} fill="url(#areaGradient)" />
            <polyline
              points={linePoints}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="0.8"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Data points */}
          {points.map((point, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-white border-2 cursor-pointer hover:scale-125 transition-transform"
              style={{
                left: `${point.x}%`,
                top: `${point.y}%`,
                borderColor: point.data.change >= 0 ? '#10b981' : '#ef4444'
              }}
            />
          ))}
        </div>

        {/* Interactive hover points */}
        <div className="absolute left-16 right-0 top-0 bottom-10 flex">
          {performanceData.map((data, i) => (
            <div key={i} className="flex-1 group relative flex items-center justify-center">
              <div className="absolute inset-0 cursor-pointer"></div>
              {/* Tooltip */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <div className="bg-gray-900 text-white text-xs rounded-lg py-2.5 px-3 shadow-xl whitespace-nowrap mb-2">
                  <div className="font-semibold text-sm mb-1">{data.month}</div>
                  <div className="text-lg font-bold text-blue-300">
                    ${data.value.toFixed(2)}
                  </div>
                  <div className={`text-sm font-medium mt-1 ${data.change >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                    {data.change >= 0 ? '↑' : '↓'} {Math.abs(data.change).toFixed(2)}%
                  </div>
                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-0.5">
                    <div className="border-4 border-transparent border-t-gray-900"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* X-axis labels */}
        <div className="absolute left-16 right-0 bottom-0 h-10 flex justify-between items-end">
          {performanceData.map((data, i) => (
            <div key={i} className="flex-1 text-center text-xs text-gray-600 font-medium">
              {data.month}
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-100">
          <div className="text-xs text-blue-600 font-medium mb-1">Current</div>
          <div className="text-base font-bold text-blue-900">
            ${performanceData[performanceData.length - 1]?.value.toFixed(2)}
          </div>
        </div>
        <div className="text-center p-3 bg-green-50 rounded-lg border border-green-100">
          <div className="text-xs text-green-600 font-medium mb-1">12M High</div>
          <div className="text-base font-bold text-green-700">
            ${Math.max(...performanceData.map(d => d.value)).toFixed(2)}
          </div>
        </div>
        <div className="text-center p-3 bg-red-50 rounded-lg border border-red-100">
          <div className="text-xs text-red-600 font-medium mb-1">12M Low</div>
          <div className="text-base font-bold text-red-700">
            ${Math.min(...performanceData.map(d => d.value)).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Legend and Info */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-200">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-green-500 bg-white"></div>
            <span className="text-xs text-gray-600">Monthly Gain</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full border-2 border-red-500 bg-white"></div>
            <span className="text-xs text-gray-600">Monthly Loss</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${performanceData[0]?.value > 0 ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
          <span className="text-xs text-gray-500 font-medium">
            {performanceData[0]?.value > 0 ? 'Live Market Data' : 'Simulated'}
          </span>
        </div>
      </div>
    </>
  )
}
