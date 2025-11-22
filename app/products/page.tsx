'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { RiskLevel, ProductType, ProductWithLogo, PerformanceData } from './types'
import { getRiskLevelColor, getRiskLevelDisplay } from './utils'
import { loadProducts, fetchPerformanceData, generateSimulatedData, saveProductPackage } from './services'
import ProductFilters from './components/ProductFilters'
import ProductCard from './components/ProductCard'
import ProductModal from './components/ProductModal'
import Pagination from './components/Pagination'
import SelectedProductsSummary from './components/SelectedProductsSummary'
import StrategySelector from './components/StrategySelector'
import { supabase } from '@/lib/supabase/client'

interface UserProfile {
  age_group?: string
  experience_level?: string
  time_horizon?: string
  income_need?: string
  life_stage?: string
  is_islamic_compliant?: boolean
}

export default function ProductsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [riskLevel, setRiskLevel] = useState<RiskLevel | null>(null)
  const [riskScore, setRiskScore] = useState<number | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [allProducts, setAllProducts] = useState<ProductWithLogo[]>([])
  const [filteredProducts, setFilteredProducts] = useState<ProductWithLogo[]>([])
  const [recommendedProducts, setRecommendedProducts] = useState<ProductWithLogo[]>([])
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set())
  const [selectedProduct, setSelectedProduct] = useState<ProductWithLogo | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([])
  const [loadingPerformance, setLoadingPerformance] = useState(false)
  const [showRecommended, setShowRecommended] = useState(true)
  const [activeTab, setActiveTab] = useState<'browse' | 'strategy'>('browse')
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null)

  // Filters
  const [selectedRiskLevels, setSelectedRiskLevels] = useState<RiskLevel[]>([])
  const [selectedType, setSelectedType] = useState<ProductType>('all')
  const [minInvestment, setMinInvestment] = useState<number>(0)
  const [maxInvestment, setMaxInvestment] = useState<number>(100000)
  const [islamicOnly, setIslamicOnly] = useState<boolean>(false)

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 6

  // Load user profile
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        
        if (user) {
          const { data, error } = await supabase
            .from('user_profiles')
            .select('age_group, experience_level, time_horizon, income_need, life_stage, is_islamic_compliant')
            .eq('id', user.id)
            .single()

          if (data && !error) {
            setUserProfile(data)
            setIslamicOnly(data.is_islamic_compliant || false)
          }
        }
      } catch (error) {
        console.error('Error loading user profile:', error)
      }
    }

    loadUserProfile()
  }, [])

  useEffect(() => {
    const initializeProducts = async () => {
      const storedRiskLevel = sessionStorage.getItem('riskLevel') as RiskLevel | null
      const storedRiskScore = sessionStorage.getItem('riskScore')

      setRiskLevel(storedRiskLevel || 'moderate')
      setSelectedRiskLevels([storedRiskLevel || 'moderate'])

      if (storedRiskScore) {
        setRiskScore(parseInt(storedRiskScore))
      }

      const products = await loadProducts()
      setAllProducts(products)
      setLoading(false)
    }

    initializeProducts()
  }, [])

  useEffect(() => {
    let filtered = allProducts

    // Apply Islamic filter first
    if (islamicOnly) {
      filtered = filtered.filter(p => p.is_islamic_compliant === true)
    }

    if (selectedRiskLevels.length > 0) {
      filtered = filtered.filter(p => selectedRiskLevels.includes(p.riskLevel as RiskLevel))
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(p => {
        const assetClass = p.asset_class?.toLowerCase()
        return assetClass === selectedType
      })
    }

    filtered = filtered.filter(p =>
      p.minimumInvestment >= minInvestment &&
      p.minimumInvestment <= maxInvestment
    )

    setFilteredProducts(filtered)

    // Get recommended products based on user profile tags
    if (userProfile) {
      getRecommendedProducts(filtered)
    } else {
      setRecommendedProducts([])
    }

    setCurrentPage(1)
  }, [allProducts, selectedRiskLevels, selectedType, minInvestment, maxInvestment, islamicOnly, userProfile])

  const getRecommendedProducts = async (products: ProductWithLogo[]) => {
    if (!userProfile) {
      setRecommendedProducts([])
      return
    }

    try {
      const profileTags = [
        userProfile.age_group,
        userProfile.experience_level,
        userProfile.time_horizon,
        userProfile.income_need,
        userProfile.life_stage
      ].filter(Boolean)

      if (profileTags.length === 0) {
        setRecommendedProducts([])
        return
      }

      const { data: matchingProductIds, error } = await supabase
        .from('product_tags')
        .select('product_id, tags!inner(value)')
        .in('tags.value', profileTags)

      if (error) throw error

      if (!matchingProductIds || matchingProductIds.length === 0) {
        setRecommendedProducts([])
        return
      }

      // Count tag matches for each product and collect matching tags
      const productMatchCounts: Record<string, number> = {}
      const productMatchingTags: Record<string, string[]> = {}
      
      matchingProductIds.forEach((item: any) => {
        const productId = item.product_id
        const tagValue = item.tags?.value
        
        productMatchCounts[productId] = (productMatchCounts[productId] || 0) + 1
        
        if (!productMatchingTags[productId]) {
          productMatchingTags[productId] = []
        }
        if (tagValue) {
          productMatchingTags[productId].push(tagValue)
        }
      })

      // Filter products that exist in filtered list and sort by match count
      const recommended = products
        .filter(p => productMatchCounts[p.id])
        .map(p => ({
          ...p,
          matchCount: productMatchCounts[p.id],
          matchingTags: productMatchingTags[p.id] || []
        }))
        .sort((a, b) => b.matchCount - a.matchCount)
        .slice(0, 6)

      setRecommendedProducts(recommended)
    } catch (error) {
      console.error('Error getting recommended products:', error)
      setRecommendedProducts([])
    }
  }

  useEffect(() => {
    if (showModal && selectedProduct) {
      setPerformanceData([])
      handleFetchPerformanceData(selectedProduct.name, selectedProduct.product_code)
    }
  }, [showModal, selectedProduct])

  const handleFetchPerformanceData = async (productName: string, productCode?: string) => {
    setLoadingPerformance(true)
    try {
      const data = await fetchPerformanceData(productName, productCode)

      if (data.length > 0) {
        setPerformanceData(data)
      } else if (selectedProduct) {
        const simulated = generateSimulatedData(selectedProduct.riskLevel)
        console.log('Generated simulated data:', simulated)
        setPerformanceData(simulated)
      }
    } catch (error) {
      console.log('Error fetching data, using simulated:', error)
      if (selectedProduct) {
        const simulated = generateSimulatedData(selectedProduct.riskLevel)
        setPerformanceData(simulated)
      }
    } finally {
      setLoadingPerformance(false)
    }
  }

  const toggleProduct = (productId: string) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev)
      if (newSet.has(productId)) {
        newSet.delete(productId)
      } else {
        newSet.add(productId)
      }
      return newSet
    })
  }

  const toggleRiskLevel = (level: RiskLevel) => {
    setSelectedRiskLevels(prev =>
      prev.includes(level)
        ? prev.filter(l => l !== level)
        : [...prev, level]
    )
  }

  const clearFilters = () => {
    setSelectedRiskLevels([])
    setSelectedType('all')
    setMinInvestment(0)
    setMaxInvestment(100000)
    setIslamicOnly(false)
  }

  const handleContinue = async () => {
    if (selectedProducts.size === 0) {
      alert('Please select at least one product to continue')
      return
    }

    setSaving(true)
    try {
      await saveProductPackage(selectedProducts, allProducts, riskLevel)
      router.push('/sign')
    } catch (error) {
      console.error('Error saving package:', error)
      alert('There was an error saving your selections. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleViewDetails = (product: ProductWithLogo) => {
    setSelectedProduct(product)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedProduct(null)
  }

  const handleToggleModalSelection = () => {
    if (selectedProduct) {
      toggleProduct(selectedProduct.id)
      setShowModal(false)
    }
  }

  const handleSelectStrategy = (strategyId: string) => {
    setSelectedStrategy(strategyId)
    
    // Create mock products based on strategy
    const mockProductsByStrategy: Record<string, ProductWithLogo[]> = {
      'risk': [
        {
          id: 'mock-aggressive-1',
          product_code: 'AGG-GROWTH-001',
          name: 'Global Tech Growth ETF',
          type: 'etf',
          asset_class: 'etfs',
          description: 'High-growth technology sector ETF focusing on innovative companies with strong market positions.',
          expectedReturn: '12-18%',
          riskLevel: 'high',
          target_risk_profile: 'aggressive',
          minimumInvestment: 1000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-aggressive-2',
          product_code: 'AGG-EMRG-002',
          name: 'Emerging Markets Equity Fund',
          type: 'stock',
          asset_class: 'stocks',
          description: 'Aggressive growth fund investing in high-potential emerging market equities.',
          expectedReturn: '10-15%',
          riskLevel: 'high',
          target_risk_profile: 'aggressive',
          minimumInvestment: 5000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-aggressive-3',
          product_code: 'AGG-CRYPTO-003',
          name: 'Digital Assets Portfolio',
          type: 'crypto',
          asset_class: 'crypto_nfts',
          description: 'Diversified portfolio of leading cryptocurrencies and blockchain assets.',
          expectedReturn: '15-25%',
          riskLevel: 'high',
          target_risk_profile: 'aggressive',
          minimumInvestment: 500,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-aggressive-4',
          product_code: 'AGG-TECH-004',
          name: 'AI & Innovation Fund',
          type: 'stock',
          asset_class: 'stocks',
          description: 'Focused on artificial intelligence, robotics, and next-generation technology companies.',
          expectedReturn: '14-20%',
          riskLevel: 'high',
          target_risk_profile: 'aggressive',
          minimumInvestment: 2500,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ],
      'time': [
        {
          id: 'mock-time-1',
          product_code: 'TIME-BAL-001',
          name: 'Target Date 2045 Fund',
          type: 'etf',
          asset_class: 'etfs',
          description: 'Balanced portfolio automatically adjusting allocation as target retirement date approaches.',
          expectedReturn: '7-10%',
          riskLevel: 'moderate',
          target_risk_profile: 'moderate',
          minimumInvestment: 1000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-time-2',
          product_code: 'TIME-DIV-002',
          name: 'Dividend Growth Portfolio',
          type: 'stock',
          asset_class: 'stocks',
          description: 'Long-term dividend-paying stocks with consistent growth history.',
          expectedReturn: '6-9%',
          riskLevel: 'moderate',
          target_risk_profile: 'moderate',
          minimumInvestment: 3000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-time-3',
          product_code: 'TIME-BOND-003',
          name: 'Long-Term Bond Fund',
          type: 'bond',
          asset_class: 'bonds',
          description: 'High-quality government and corporate bonds with maturities of 10+ years.',
          expectedReturn: '4-6%',
          riskLevel: 'below-average',
          target_risk_profile: 'conservative',
          minimumInvestment: 2000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-time-4',
          product_code: 'TIME-REIT-004',
          name: 'Real Estate Investment Trust',
          type: 'reits',
          asset_class: 'reits',
          description: 'Diversified portfolio of income-generating real estate properties.',
          expectedReturn: '7-11%',
          riskLevel: 'moderate',
          target_risk_profile: 'moderate',
          minimumInvestment: 2500,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ],
      'income': [
        {
          id: 'mock-income-1',
          product_code: 'INC-BOND-001',
          name: 'High-Yield Corporate Bond Fund',
          type: 'bond',
          asset_class: 'bonds',
          description: 'Investment-grade corporate bonds providing steady income with moderate risk.',
          expectedReturn: '5-7%',
          riskLevel: 'below-average',
          target_risk_profile: 'conservative',
          minimumInvestment: 5000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-income-2',
          product_code: 'INC-DIV-002',
          name: 'Monthly Dividend Income Portfolio',
          type: 'stock',
          asset_class: 'stocks',
          description: 'Blue-chip dividend stocks providing consistent monthly income distributions.',
          expectedReturn: '5-8%',
          riskLevel: 'below-average',
          target_risk_profile: 'conservative',
          minimumInvestment: 3000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-income-3',
          product_code: 'INC-REIT-003',
          name: 'Commercial REIT Income Fund',
          type: 'reits',
          asset_class: 'reits',
          description: 'Commercial real estate properties generating stable rental income.',
          expectedReturn: '6-9%',
          riskLevel: 'moderate',
          target_risk_profile: 'moderate',
          minimumInvestment: 4000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-income-4',
          product_code: 'INC-MUN-004',
          name: 'Tax-Free Municipal Bond Fund',
          type: 'bond',
          asset_class: 'bonds',
          description: 'Tax-advantaged municipal bonds for income-focused investors.',
          expectedReturn: '3-5%',
          riskLevel: 'low',
          target_risk_profile: 'ultra-conservative',
          minimumInvestment: 2500,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ],
      'life': [
        {
          id: 'mock-life-1',
          product_code: 'LIFE-BAL-001',
          name: 'Lifecycle Balanced Fund',
          type: 'etf',
          asset_class: 'etfs',
          description: 'Professionally managed balanced portfolio adjusted for your life stage.',
          expectedReturn: '6-9%',
          riskLevel: 'moderate',
          target_risk_profile: 'moderate',
          minimumInvestment: 2000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-life-2',
          product_code: 'LIFE-ESG-002',
          name: 'Sustainable Impact Portfolio',
          type: 'esg',
          asset_class: 'esg',
          description: 'ESG-focused investments aligned with environmental and social values.',
          expectedReturn: '7-10%',
          riskLevel: 'moderate',
          target_risk_profile: 'moderate',
          minimumInvestment: 1500,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-life-3',
          product_code: 'LIFE-GLBL-003',
          name: 'Global Diversified Index',
          type: 'etf',
          asset_class: 'stocks',
          description: 'Broad market exposure across global equities for long-term growth.',
          expectedReturn: '8-11%',
          riskLevel: 'moderate',
          target_risk_profile: 'moderate',
          minimumInvestment: 1000,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 'mock-life-4',
          product_code: 'LIFE-GOLD-004',
          name: 'Precious Metals Protection Fund',
          type: 'gold',
          asset_class: 'gold',
          description: 'Gold and precious metals for portfolio diversification and wealth preservation.',
          expectedReturn: '4-7%',
          riskLevel: 'below-average',
          target_risk_profile: 'conservative',
          minimumInvestment: 2500,
          logo_url: undefined,
          is_islamic_compliant: false,
          is_active: true,
          display_order: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]
    }
    
    // Set mock products for selected strategy
    const mockProducts = mockProductsByStrategy[strategyId] || []
    setFilteredProducts(mockProducts)
    
    // Clear other filters
    setSelectedType('all')
    setSelectedRiskLevels([])
  }

  // Filter out recommended products from the main list if they are being shown
  const displayProducts = showRecommended && recommendedProducts.length > 0
    ? filteredProducts.filter(p => !recommendedProducts.some(rp => rp.id === p.id))
    : filteredProducts

  // Pagination
  const totalPages = Math.ceil(displayProducts.length / itemsPerPage)
  const paginatedProducts = displayProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your personalized recommendations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Investment Products</h1>
          
          {/* User Profile Status Banner */}
          {userProfile && (
            <div className="mb-6 max-w-3xl mx-auto">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-green-800 font-semibold">Account Information</span>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2 text-sm">
                  {userProfile.age_group && (
                    <span className="bg-white px-3 py-1 rounded-full text-green-700 font-medium border border-green-200">
                      {userProfile.age_group.replace('_', ' ')}
                    </span>
                  )}
                  {userProfile.experience_level && (
                    <span className="bg-white px-3 py-1 rounded-full text-green-700 font-medium border border-green-200">
                      {userProfile.experience_level} investor
                    </span>
                  )}
                  {userProfile.time_horizon && (
                    <span className="bg-white px-3 py-1 rounded-full text-green-700 font-medium border border-green-200">
                      {userProfile.time_horizon.replace('_', '-')} term
                    </span>
                  )}
                  {userProfile.is_islamic_compliant && (
                    <span className="bg-white px-3 py-1 rounded-full text-green-700 font-medium border border-green-200">
                      ✓ Islamic Compliant
                    </span>
                  )}
                </div>
                <p className="text-xs text-green-700 mt-2">
                  We're matching products to your investment profile. Update your <a href="/profile" className="underline hover:text-green-800 font-semibold">profile</a> anytime.
                </p>
              </div>
            </div>
          )}

          {riskScore ? (
            <>
              <div className="flex items-center justify-center gap-4 mb-2">
                <span className="text-gray-600">Your Risk Profile:</span>
                <span className={`px-4 py-2 rounded-full font-semibold ${getRiskLevelColor(riskLevel || '')}`}>
                  {getRiskLevelDisplay(riskLevel || '')}
                </span>
                <span className="text-gray-600">Score: {riskScore}/47</span>
              </div>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Browse products curated for your risk profile, or adjust filters to explore other options.
              </p>
            </>
          ) : (
            <>
              <p className="text-gray-600 max-w-2xl mx-auto mb-4">
                Browse our investment products. Complete the <a href="/assessment" className="text-primary-600 underline hover:text-primary-700">risk assessment</a> to get personalized recommendations.
              </p>
            </>
          )}
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex gap-2 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('browse')}
              className={`px-6 py-3 font-semibold transition-colors border-b-2 ${
                activeTab === 'browse'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Browse Products
            </button>
            <button
              onClick={() => setActiveTab('strategy')}
              className={`px-6 py-3 font-semibold transition-colors border-b-2 ${
                activeTab === 'strategy'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              Strategy-Based Selection
            </button>
          </div>
        </div>

        {/* Product Modal */}
        {showModal && selectedProduct && (
          <ProductModal
            product={selectedProduct}
            isSelected={selectedProducts.has(selectedProduct.id)}
            performanceData={performanceData}
            loadingPerformance={loadingPerformance}
            onClose={handleCloseModal}
            onToggleSelection={handleToggleModalSelection}
          />
        )}

        {activeTab === 'strategy' ? (
          /* Strategy View */
          <div className="space-y-6">
            <StrategySelector
              selectedStrategy={selectedStrategy}
              onSelectStrategy={handleSelectStrategy}
              riskLevel={riskLevel}
              timeHorizon={userProfile?.time_horizon}
              incomeNeed={userProfile?.income_need}
              lifeStage={userProfile?.life_stage}
            />

            {selectedStrategy && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Products for {selectedStrategy.charAt(0).toUpperCase() + selectedStrategy.slice(1)}-Based Strategy
                </h3>
                
                {filteredProducts.length > 0 ? (
                  <>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                      {filteredProducts.slice(0, 6).map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          isSelected={selectedProducts.has(product.id)}
                          onToggleSelection={toggleProduct}
                          onViewDetails={handleViewDetails}
                        />
                      ))}
                    </div>
                    
                    {filteredProducts.length > 6 && (
                      <div className="text-center">
                        <button
                          onClick={() => setActiveTab('browse')}
                          className="text-primary-600 hover:text-primary-700 font-semibold"
                        >
                          View all {filteredProducts.length} products →
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-gray-600 text-center py-8">
                    No products match this strategy. Try adjusting your filters.
                  </p>
                )}
              </div>
            )}

            <SelectedProductsSummary
              selectedProducts={selectedProducts}
              allProducts={allProducts}
              saving={saving}
              onContinue={handleContinue}
            />
          </div>
        ) : (
          /* Browse View */
          <div className="grid lg:grid-cols-4 gap-6">
          {/* Strategy Badge */}
          {selectedStrategy && (
            <div className="lg:col-span-4 mb-4">
              <div className="bg-gradient-to-r from-primary-50 to-primary-100 border-2 border-primary-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <svg className="w-6 h-6 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 9a1 1 0 012 0v4a1 1 0 11-2 0V9zm1-5a1 1 0 100 2 1 1 0 000-2z" />
                    </svg>
                    <div>
                      <span className="text-primary-900 font-semibold">
                        Viewing products for: {selectedStrategy.charAt(0).toUpperCase() + selectedStrategy.slice(1)}-Based Strategy
                      </span>
                      <p className="text-sm text-primary-700">
                        Products are filtered to match your selected investment strategy allocation
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedStrategy(null)
                      setSelectedType('all')
                    }}
                    className="text-primary-600 hover:text-primary-800 font-semibold text-sm"
                  >
                    Clear Strategy
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <ProductFilters
              selectedRiskLevels={selectedRiskLevels}
              selectedType={selectedType}
              minInvestment={minInvestment}
              maxInvestment={maxInvestment}
              islamicOnly={islamicOnly}
              filteredCount={filteredProducts.length}
              onToggleRiskLevel={toggleRiskLevel}
              onTypeChange={setSelectedType}
              onMinInvestmentChange={setMinInvestment}
              onMaxInvestmentChange={setMaxInvestment}
              onIslamicOnlyChange={setIslamicOnly}
              onClearFilters={clearFilters}
            />
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {/* Recommended Products Section */}
            {recommendedProducts.length > 0 && showRecommended && (
              <div className="mb-8">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <svg className="w-6 h-6 text-primary-600" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      Recommended for You
                    </h2>
                    <button
                      onClick={() => setShowRecommended(false)}
                      className="text-gray-500 hover:text-gray-700 text-sm"
                    >
                      Hide
                    </button>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800 font-medium mb-2">Matching based on your profile tags:</p>
                    <div className="flex flex-wrap gap-2">
                      {userProfile?.age_group && (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full border border-blue-300">
                          Age: {userProfile.age_group.replace('_', ' ')}
                        </span>
                      )}
                      {userProfile?.experience_level && (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full border border-blue-300">
                          Experience: {userProfile.experience_level}
                        </span>
                      )}
                      {userProfile?.time_horizon && (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full border border-blue-300">
                          Timeline: {userProfile.time_horizon.replace('_', '-')} term
                        </span>
                      )}
                      {userProfile?.income_need && (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full border border-blue-300">
                          Income: {userProfile.income_need.replace('_', ' ')}
                        </span>
                      )}
                      {userProfile?.life_stage && (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full border border-blue-300">
                          Stage: {userProfile.life_stage.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  {recommendedProducts.map((product) => (
                    <div key={product.id} className="relative">
                      <div className="absolute -top-2 -right-2 z-10 bg-gradient-to-r from-primary-600 to-primary-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                        {product.matchCount || 0} Match{(product.matchCount || 0) > 1 ? 'es' : ''}
                      </div>
                      <div className="h-full">
                        <ProductCard
                          product={product}
                          isSelected={selectedProducts.has(product.id)}
                          onToggleSelection={toggleProduct}
                          onViewDetails={handleViewDetails}
                        />
                        {product.matchingTags && product.matchingTags.length > 0 && (
                          <div className="mt-2 bg-green-50 border border-green-200 rounded-lg p-2">
                            <p className="text-xs text-green-700 font-semibold mb-1">Matched Tags:</p>
                            <div className="flex flex-wrap gap-1">
                              {product.matchingTags.map((tag, idx) => (
                                <span key={idx} className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full border border-green-300">
                                  {tag.replace('_', ' ')}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Products Section */}
            {paginatedProducts.length > 0 ? (
              <>
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {recommendedProducts.length > 0 ? 'All Products' : 'Products'}
                  </h2>
                  {!showRecommended && recommendedProducts.length > 0 && (
                    <button
                      onClick={() => setShowRecommended(true)}
                      className="text-primary-600 hover:text-primary-700 text-sm font-semibold"
                    >
                      Show Recommendations
                    </button>
                  )}
                </div>
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  {paginatedProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      isSelected={selectedProducts.has(product.id)}
                      onToggleSelection={toggleProduct}
                      onViewDetails={handleViewDetails}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                />
              </>
            ) : filteredProducts.length === 0 ? (
              <div className="bg-white p-12 rounded-lg shadow-lg text-center">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">Try adjusting your filters to see more products</p>
                <button
                  onClick={clearFilters}
                  className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : null}

            <SelectedProductsSummary
              selectedProducts={selectedProducts}
              allProducts={allProducts}
              saving={saving}
              onContinue={handleContinue}
            />
          </div>
        </div>
        )}
      </div>
    </div>
  )
}
