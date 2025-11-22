import { supabase } from '@/lib/supabase/client'
import { productsByRiskLevel } from '@/lib/products'
import { ProductWithLogo, PerformanceData } from './types'

export const loadProducts = async () => {
  try {
    const { data: dbProducts, error } = await supabase
      .from('products')
      .select(`
        *,
        product_tags (
          tag_id,
          tags (
            id,
            category,
            value,
            display_name,
            description
          )
        )
      `)
      .eq('is_active', true)
      .order('display_order')

    if (!error && dbProducts && dbProducts.length > 0) {
      return dbProducts.map(p => ({
        id: p.id,
        name: p.name,
        type: p.type,
        description: p.description,
        expectedReturn: p.expected_return,
        riskLevel: p.target_risk_profile,
        minimumInvestment: p.minimum_investment,
        logo_url: p.logo_url,
        product_code: p.product_code,
        asset_class: p.asset_class,
        is_islamic_compliant: p.is_islamic_compliant,
        tags: p.product_tags?.map((pt: any) => pt.tags).filter(Boolean) || []
      })) as ProductWithLogo[]
    }

    return Object.values(productsByRiskLevel).flat() as ProductWithLogo[]
  } catch (error) {
    console.log('Using hardcoded products')
    return Object.values(productsByRiskLevel).flat() as ProductWithLogo[]
  }
}

export const fetchPerformanceData = async (
  productName: string,
  productCode?: string
): Promise<PerformanceData[]> => {
  try {
    const tickerMatch = productCode?.match(/\(([A-Z]+)\)/) || productName.match(/\(([A-Z]+)\)/)
    const ticker = tickerMatch ? tickerMatch[1] : null

    console.log('Fetching data for ticker:', ticker)

    if (!ticker) {
      console.log('No ticker found, using simulated data')
      return []
    }

    const apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY || 'demo'
    const url = `https://www.alphavantage.co/query?function=TIME_SERIES_MONTHLY&symbol=${ticker}&apikey=${apiKey}`
    console.log('Fetching from:', url)

    const response = await fetch(url)
    const data = await response.json()

    console.log('API Response:', data)

    if (data['Monthly Time Series']) {
      const timeSeries = data['Monthly Time Series']
      const allDates = Object.keys(timeSeries).sort()
      const last12Months = allDates.slice(-12)

      return last12Months.map((date, index) => {
        const monthData = timeSeries[date]
        const closePrice = parseFloat(monthData['4. close'])
        const prevDate = index > 0 ? last12Months[index - 1] : null
        const prevPrice = prevDate ? parseFloat(timeSeries[prevDate]['4. close']) : closePrice
        const change = prevDate ? ((closePrice - prevPrice) / prevPrice) * 100 : 0

        return {
          month: new Date(date).toLocaleString('en', { month: 'short' }),
          value: closePrice,
          change: change
        }
      })
    }

    return []
  } catch (error) {
    console.log('Error fetching data:', error)
    return []
  }
}

export const generateSimulatedData = (riskLevel: string): PerformanceData[] => {
  const baseReturn = riskLevel === 'high' ? 8 :
    riskLevel === 'above-average' ? 6 :
      riskLevel === 'moderate' ? 5 :
        riskLevel === 'below-average' ? 4 :
          riskLevel === 'medium' ? 5 : 3

  const volatility = riskLevel === 'high' ? 3 :
    riskLevel === 'above-average' ? 2 :
      riskLevel === 'moderate' ? 1.5 :
        riskLevel === 'below-average' ? 1 :
          riskLevel === 'medium' ? 1.5 : 0.5

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  return months.map((month, i) => {
    const change = (Math.sin(i * 0.5) * volatility) + (Math.random() - 0.5) * volatility
    return {
      month,
      value: 0, // Mark as simulated
      change
    }
  })
}

export const saveProductPackage = async (
  selectedProducts: Set<string>,
  allProducts: ProductWithLogo[],
  riskLevel: string | null
) => {
  const selectedProductData = allProducts.filter(p => selectedProducts.has(p.id))
  sessionStorage.setItem('selectedProducts', JSON.stringify(selectedProductData))

  try {
    const { data: { user } } = await supabase.auth.getUser()

    if (user) {
      const assessmentId = sessionStorage.getItem('assessmentId')

      const { data: packageData, error } = await supabase
        .from('product_packages')
        .insert({
          user_id: user.id,
          assessment_id: assessmentId,
          package_type: riskLevel || 'moderate',
          products: selectedProductData,
          status: 'pending'
        })
        .select()
        .single()

      if (!error && packageData) {
        sessionStorage.setItem('packageId', packageData.id)
      }
    }
  } catch (dbError) {
    console.log('Database not available, continuing with sessionStorage')
  }
}
