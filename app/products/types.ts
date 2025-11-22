import { Product } from '@/lib/products'

export type RiskLevel = 'low' | 'below-average' | 'moderate' | 'above-average' | 'high'
export type ProductType = 'all' | 'stock' | 'etf' | 'bond' | 'crypto' | 'options' | 'metals' | 'gold' | 'esg' | 'reits' | 'hedge_fund' | 'fx'

export interface Tag {
  id: string
  category: string
  value: string
  display_name: string
  description?: string
}

export interface ProductWithLogo extends Omit<Product, 'riskLevel'> {
  logo_url?: string
  product_code?: string
  riskLevel: RiskLevel | 'low' | 'medium' | 'high'
  asset_class?: string
  is_islamic_compliant?: boolean
  tags?: Tag[]
  matchCount?: number
  matchingTags?: string[]
}

export interface PerformanceData {
  month: string
  value: number
  change: number
}
