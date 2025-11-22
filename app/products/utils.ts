import { RiskLevel } from './types'

export const getRiskBadgeColor = (level: RiskLevel): string => {
  switch (level) {
    case 'low': return 'text-green-700 bg-green-100'
    case 'below-average': return 'text-blue-700 bg-blue-100'
    case 'moderate': return 'text-yellow-700 bg-yellow-100'
    case 'above-average': return 'text-orange-700 bg-orange-100'
    case 'high': return 'text-red-700 bg-red-100'
    default: return 'text-gray-700 bg-gray-100'
  }
}

export const getRiskLevelColor = (level: string): string => {
  switch (level) {
    case 'low': return 'text-green-600 bg-green-100'
    case 'below-average': return 'text-blue-600 bg-blue-100'
    case 'moderate': return 'text-yellow-600 bg-yellow-100'
    case 'above-average': return 'text-orange-600 bg-orange-100'
    case 'high': return 'text-red-600 bg-red-100'
    default: return 'text-gray-600 bg-gray-100'
  }
}

export const getRiskLevelDisplay = (level: string): string => {
  return level.charAt(0).toUpperCase() + level.slice(1)
}
