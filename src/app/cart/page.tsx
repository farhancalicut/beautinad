'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useCart } from '@/context/CartContext'
import Image from 'next/image'

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart()

  const subtotal = getCartTotal()
  const shipping = subtotal > 999 ? 0 : 50
  const tax = Math.round(subtotal * 0.18) // 18% GST
  const total = subtotal + shipping + tax

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-primary-100 pt-20 md:pt-24 pb-8 md:pb-12 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12 md:py-16"
          >
            <div className="text-6xl md:text-8xl mb-4 md:mb-6">🛒</div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-serif font-bold text-gray-800 mb-3 md:mb-4">
              Your Cart is Empty
            </h1>
            <p className="text-base md:text-lg text-gray-600 mb-6 md:mb-8">
              Add some natural beauty products to get started!
            </p>
            <Link href="/products" className="btn-primary text-base md:text-lg">
              Browse Products 🌿
            </Link>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-primary-100 pt-20 md:pt-24 pb-8 md:pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-8 gap-3 md:gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-serif font-bold text-nature-forest mb-1 md:mb-2">
              Shopping Cart
            </h1>
            <p className="text-sm md:text-base text-gray-600">
              {cart.length} {cart.length === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>
          <button
            onClick={clearCart}
            className="text-red-600 hover:text-red-700 font-semibold text-sm md:text-base px-4 md:px-0"
          >
            Clear Cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {/* Cart Items - Mobile Optimized */}
          <div className="lg:col-span-2 space-y-3 md:space-y-4">
            <AnimatePresence>
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-xl md:rounded-2xl shadow-md overflow-hidden"
                >
                  <div className="flex flex-col sm:flex-row gap-3 md:gap-4 p-4 md:p-6">
                    {/* Product Image - Optimized for mobile */}
                    <Link 
                      href={`/products/${item.id}`}
                      className="relative w-full sm:w-28 md:w-32 h-40 sm:h-28 md:h-32 flex-shrink-0 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg overflow-hidden group"
                    >
                      {item.images && item.images[0] ? (
                        <img
                          src={item.images[0]}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-5xl">
                          🌿
                        </div>
                      )}
                    </Link>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2 mb-2 md:mb-3">
                        <div className="flex-1 min-w-0">
                          <Link href={`/products/${item.id}`}>
                            <h3 className="font-serif text-base md:text-lg lg:text-xl font-bold text-nature-forest hover:text-nature-leaf transition-colors line-clamp-2">
                              {item.name}
                            </h3>
                          </Link>
                          {item.tags && item.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1 md:mt-2">
                              {item.tags.slice(0, 2).map((tag, i) => (
                                <span
                                  key={i}
                                  className="text-xs bg-primary-100 text-nature-forest px-2 py-0.5 rounded-full"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-700 p-1.5 md:p-2 -mr-1 md:-mr-2 flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>

                      {/* Price & Quantity - Mobile Optimized */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 md:gap-3 lg:gap-4">
                        {/* Quantity Selector */}
                        <div className="flex items-center gap-2 md:gap-3">
                          <span className="text-xs md:text-sm text-gray-600 font-medium">Qty:</span>
                          <div className="flex items-center bg-gray-100 rounded-lg">
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-gray-600 hover:text-nature-forest font-bold text-lg md:text-xl"
                              disabled={item.quantity <= 1}
                            >
                              −
                            </button>
                            <span className="w-10 md:w-12 text-center font-bold text-base md:text-lg">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center text-gray-600 hover:text-nature-forest font-bold text-lg md:text-xl"
                              disabled={item.quantity >= item.stockQuantity}
                            >
                              +
                            </button>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="text-right">
                          <div className="text-xl md:text-2xl font-bold text-nature-leaf">
                            ₹{item.price * item.quantity}
                          </div>
                          <div className="text-xs md:text-sm text-gray-500">
                            ₹{item.price} each
                          </div>
                        </div>
                      </div>

                      {/* Stock Warning */}
                      {item.quantity >= item.stockQuantity && (
                        <div className="mt-2 md:mt-3 text-xs md:text-sm text-amber-600 bg-amber-50 px-2 md:px-3 py-1.5 md:py-2 rounded-lg">
                          ⚠️ Maximum available quantity
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary - Sticky on desktop, fixed bottom on mobile */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <div className="bg-white rounded-xl md:rounded-2xl shadow-lg p-4 md:p-6">
                <h2 className="text-xl md:text-2xl font-serif font-bold text-nature-forest mb-4 md:mb-6">
                  Order Summary
                </h2>

                <div className="space-y-2 md:space-y-3 mb-4 md:mb-6">
                  <div className="flex justify-between text-sm md:text-base text-gray-700">
                    <span>Subtotal</span>
                    <span className="font-semibold">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-sm md:text-base text-gray-700">
                    <span>Shipping</span>
                    <span className="font-semibold">
                      {shipping === 0 ? (
                        <span className="text-green-600">FREE</span>
                      ) : (
                        `₹${shipping}`
                      )}
                    </span>
                  </div>
                  {shipping > 0 && (
                    <div className="text-xs md:text-sm text-amber-600 bg-amber-50 px-2 md:px-3 py-1.5 md:py-2 rounded-lg">
                      Add ₹{1000 - subtotal} more for FREE shipping!
                    </div>
                  )}
                  <div className="flex justify-between text-sm md:text-base text-gray-700">
                    <span>Tax (GST 18%)</span>
                    <span className="font-semibold">₹{tax}</span>
                  </div>
                  <div className="border-t-2 border-gray-200 pt-2 md:pt-3">
                    <div className="flex justify-between text-lg md:text-xl font-bold text-nature-forest">
                      <span>Total</span>
                      <span>₹{total}</span>
                    </div>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="block w-full btn-primary text-center text-base md:text-lg mb-2 md:mb-3"
                >
                  Proceed to Checkout →
                </Link>

                <Link
                  href="/products"
                  className="block w-full btn-secondary text-center text-sm md:text-base"
                >
                  Continue Shopping
                </Link>

                {/* Trust Badges */}
                <div className="mt-4 md:mt-6 pt-4 md:pt-6 border-t border-gray-200">
                  <div className="space-y-2 md:space-y-3 text-xs md:text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 md:w-5 md:h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Secure Payment</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 md:w-5 md:h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                      </svg>
                      <span>Free shipping on orders above ₹999</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 md:w-5 md:h-5 text-green-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span>Easy 30-day returns</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Bar - Fixed on mobile */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 p-3 md:p-4 shadow-lg lg:hidden z-40">
        <div className="flex items-center justify-between gap-3 md:gap-4">
          <div>
            <div className="text-xs md:text-sm text-gray-600">Total</div>
            <div className="text-xl md:text-2xl font-bold text-nature-forest">₹{total}</div>
          </div>
          <Link href="/checkout" className="btn-primary px-6 md:px-8 py-2.5 md:py-3 text-base md:text-lg whitespace-nowrap">
            Checkout →
          </Link>
        </div>
      </div>

      {/* Spacer for mobile bottom bar */}
      <div className="h-20 md:h-24 lg:hidden"></div>
    </div>
  )
}
