'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getProducts, getProductsByCategory } from '@/lib/firestore'
import { useCart } from '@/context/CartContext'
import type { Product } from '@/types'

const categories = [
  { id: 'all', name: 'All Products', icon: '🌿' },
  { id: 'skincare', name: 'Skincare', icon: '✨' },
  { id: 'haircare', name: 'Haircare', icon: '💇' },
  { id: 'bodycare', name: 'Bodycare', icon: '🧴' },
  { id: 'wellness', name: 'Wellness', icon: '🍃' },
]

export default function ProductsPage() {
  const router = useRouter()
  const { addToCart, isInCart } = useCart()
  
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('featured')
  const [addedProductId, setAddedProductId] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    filterAndSortProducts()
  }, [products, selectedCategory, searchQuery, sortBy])

  const fetchProducts = async () => {
    try {
      const allProducts = await getProducts()
      setProducts(allProducts)
      setFilteredProducts(allProducts)
    } catch (error) {
      console.error('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterAndSortProducts = () => {
    let filtered = [...products]

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory)
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'featured':
      default:
        filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
        break
    }

    setFilteredProducts(filtered)
  }

  return (
    <div className="min-h-screen bg-primary-100 pt-20 md:pt-24 pb-8 md:pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 md:mb-12"
        >
          <h1 className="font-display text-4xl md:text-display text-nature-forest mb-3 md:mb-4">
            Our Natural Products
          </h1>
          <p className="text-base md:text-body-lg text-gray-700 max-w-2xl mx-auto px-4">
            Discover pure, chemical-free beauty products from the heart of Wayanad
          </p>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6 md:mb-8"
        >
          <div className="relative max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Search products, ingredients, or benefits..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 md:px-6 py-3 md:py-4 pl-10 md:pl-12 rounded-full border-2 border-nature-forest/20 focus:border-nature-forest focus:outline-none shadow-lg text-sm md:text-base"
            />
            <svg
              className="absolute left-3 md:left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 md:w-6 md:h-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap justify-center gap-2 md:gap-3 mb-6 md:mb-8"
        >
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 md:px-6 py-2 md:py-3 rounded-full font-semibold transition-all duration-300 text-sm md:text-base ${
                selectedCategory === category.id
                  ? 'bg-nature-forest text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-primary-200 border-2 border-white shadow-sm hover:shadow-md'
              }`}
            >
              <span className="mr-2">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </motion.div>

        {/* Sort & Results Count */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 md:gap-0 mb-4 md:mb-6">
          <p className="text-sm md:text-base text-gray-800">
            Showing <span className="font-semibold text-nature-forest">{filteredProducts.length}</span> product{filteredProducts.length !== 1 ? 's' : ''}
          </p>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 md:px-4 py-2 rounded-lg border-2 border-white bg-white focus:border-nature-forest focus:outline-none shadow-sm text-sm md:text-base w-full sm:w-auto"
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-64 bg-gray-200"></div>
                <div className="p-6">
                  <div className="h-6 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-serif font-bold text-gray-800 mb-2">
              No products found
            </h3>
            <p className="text-gray-600 mb-6">
              Try adjusting your search or filters
            </p>
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('all')
              }}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
            <AnimatePresence>
              {filteredProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="card group cursor-pointer"
                >
                  <Link href={`/products/${product.id}`}>
                    {/* Product Image */}
                    <div className="relative h-64 bg-gradient-to-br from-primary-100 to-primary-200 overflow-hidden">
                      {product.images && product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-9xl">
                          🌿
                        </div>
                      )}
                      {product.featured && (
                        <div className="absolute top-4 right-4 bg-nature-forest text-white px-3 py-1 rounded-full text-sm font-semibold">
                          ⭐ Featured
                        </div>
                      )}
                      {product.originalPrice && (
                        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="p-6">
                      <h3 className="font-display text-h4 text-white mb-3 group-hover:text-gray-100 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-body-sm text-gray-100 mb-4 line-clamp-2">
                        {product.description}
                      </p>

                      {/* Rating */}
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex text-yellow-300">
                          {[...Array(5)].map((_, i) => (
                            <span key={i}>
                              {i < Math.floor(product.rating) ? '★' : '☆'}
                            </span>
                          ))}
                        </div>
                        <span className="text-body-sm text-gray-200">
                          {product.rating} ({product.reviewCount} reviews)
                        </span>
                      </div>

                      {/* Tags */}
                      {product.tags && product.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {product.tags.slice(0, 3).map((tag, i) => (
                            <span
                              key={i}
                              className="text-body-sm bg-white/20 text-white px-2 py-1 rounded-full border border-white/30"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Price & CTA */}
                      <div className="flex flex-col gap-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-h3 font-bold text-white">
                              ₹{product.price}
                            </span>
                            {product.originalPrice && (
                              <span className="text-body-sm text-gray-300 line-through ml-2">
                                ₹{product.originalPrice}
                              </span>
                            )}
                          </div>
                          {!product.inStock && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full font-semibold">
                              Out of Stock
                            </span>
                          )}
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={(e) => {
                              e.preventDefault()
                              addToCart(product, 1)
                              setAddedProductId(product.id)
                              setTimeout(() => setAddedProductId(null), 2000)
                            }}
                            disabled={!product.inStock}
                            className="flex-1 bg-white text-nature-forest text-sm py-2 px-3 rounded-full hover:bg-primary-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                          >
                            {addedProductId === product.id ? '✓ Added' : isInCart(product.id) ? 'Add More' : '🛒 Add to Cart'}
                          </button>
                          <Link
                            href={`/products/${product.id}`}
                            className="bg-white/20 text-white text-sm py-2 px-4 rounded-full hover:bg-white/30 transition-colors font-semibold whitespace-nowrap border border-white/40"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
