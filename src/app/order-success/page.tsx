'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import confetti from 'canvas-confetti'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

export default function OrderSuccessPage() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const paymentId = searchParams.get('paymentId')
  const method = searchParams.get('method')
  
  const [orderDetails, setOrderDetails] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch order details from Firestore
    const fetchOrder = async () => {
      if (!orderId) {
        setLoading(false)
        return
      }

      try {
        const orderDoc = await getDoc(doc(db, 'orders', orderId))
        if (orderDoc.exists()) {
          setOrderDetails({ id: orderDoc.id, ...orderDoc.data() })
        }
      } catch (error) {
        console.error('Error fetching order:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId])
  useEffect(() => {
    // Trigger confetti animation
    const duration = 3 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min
    }

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)
      
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      })
    }, 250)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-nature-green pt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <span className="text-5xl">✓</span>
          </motion.div>

          {/* Success Message */}
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="font-serif text-3xl md:text-4xl font-bold text-nature-forest mb-4"
          >
            Order Placed Successfully! 🎉
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg text-gray-600 mb-8"
          >
            Thank you for choosing Beautynad! Your order is being prepared with love and care from Wayanad, Kerala.
          </motion.p>

          {/* Order Details */}
          {loading ? (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-gray-50 rounded-xl p-6 mb-8"
            >
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </motion.div>
          ) : orderDetails ? (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-gray-50 rounded-xl p-6 mb-8 text-left"
            >
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order ID</p>
                  <p className="font-semibold text-gray-900 font-mono">#{orderId?.substring(0, 8).toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Payment Method</p>
                  <p className="font-semibold text-gray-900">
                    {method === 'cod' ? '💵 Cash on Delivery' : '💳 Online Payment'}
                  </p>
                </div>
              </div>

              {paymentId && (
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-1">Payment ID</p>
                  <p className="font-semibold text-gray-900 font-mono text-sm">{paymentId}</p>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order Total</p>
                  <p className="font-bold text-2xl text-nature-leaf">₹{orderDetails.total}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Estimated Delivery</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'long'
                    })}
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="bg-gray-50 rounded-xl p-6 mb-8 text-left"
            >
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Order ID</p>
                  <p className="font-semibold text-gray-900 font-mono">#{orderId?.substring(0, 8).toUpperCase() || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Estimated Delivery</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'short', 
                      year: 'numeric' 
                    })}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* What's Next */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mb-8"
          >
            <h3 className="font-semibold text-gray-900 mb-4">What happens next?</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="flex flex-col items-center p-4 bg-primary-50 rounded-lg">
                <span className="text-3xl mb-2">📦</span>
                <p className="font-semibold text-gray-900 mb-1">Order Processing</p>
                <p className="text-gray-600 text-xs">We prepare your order</p>
              </div>
              <div className="flex flex-col items-center p-4 bg-primary-50 rounded-lg">
                <span className="text-3xl mb-2">🚚</span>
                <p className="font-semibold text-gray-900 mb-1">In Transit</p>
                <p className="text-gray-600 text-xs">On the way to you</p>
              </div>
              <div className="flex flex-col items-center p-4 bg-primary-50 rounded-lg">
                <span className="text-3xl mb-2">🎁</span>
                <p className="font-semibold text-gray-900 mb-1">Delivered</p>
                <p className="text-gray-600 text-xs">Enjoy your products!</p>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              href="/products"
              className="btn-primary text-base px-8 py-3"
            >
              Continue Shopping
            </Link>
            <Link
              href="/"
              className="btn-secondary text-base px-8 py-3"
            >
              Back to Home
            </Link>
          </motion.div>

          {/* Support Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 pt-8 border-t border-gray-200"
          >
            <p className="text-sm text-gray-600">
              Need help? Contact us at{' '}
              <a href="mailto:support@beautynad.com" className="text-primary-600 font-semibold hover:underline">
                support@beautynad.com
              </a>
              {' '}or call{' '}
              <a href="tel:+919876543210" className="text-primary-600 font-semibold hover:underline">
                +91 98765 43210
              </a>
            </p>
          </motion.div>
        </motion.div>

        {/* Additional Trust Elements */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-8 grid md:grid-cols-3 gap-6 text-center"
        >
          <div className="bg-white/80 backdrop-blur rounded-xl p-6 shadow-sm">
            <span className="text-3xl mb-2 block">🌿</span>
            <p className="font-semibold text-gray-900">100% Natural</p>
            <p className="text-sm text-gray-600 mt-1">Pure ingredients from Wayanad</p>
          </div>
          <div className="bg-white/80 backdrop-blur rounded-xl p-6 shadow-sm">
            <span className="text-3xl mb-2 block">🔒</span>
            <p className="font-semibold text-gray-900">Secure Payment</p>
            <p className="text-sm text-gray-600 mt-1">Your data is protected</p>
          </div>
          <div className="bg-white/80 backdrop-blur rounded-xl p-6 shadow-sm">
            <span className="text-3xl mb-2 block">↩️</span>
            <p className="font-semibold text-gray-900">Easy Returns</p>
            <p className="text-sm text-gray-600 mt-1">7-day return policy</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
