'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'

export default function PaymentReturnPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { clearCart } = useCart()
  
  const [status, setStatus] = useState<'verifying' | 'success' | 'failed'>('verifying')
  const [message, setMessage] = useState('')
  const [orderId, setOrderId] = useState('')

  useEffect(() => {
    const verifyPayment = async () => {
      // Get transaction ID from URL
      const merchantTransactionId = searchParams.get('transactionId')
      
      if (!merchantTransactionId) {
        setStatus('failed')
        setMessage('Invalid payment reference')
        return
      }

      try {
        // Retrieve order data from localStorage
        const orderDataString = localStorage.getItem(`order_${merchantTransactionId}`)
        
        if (!orderDataString) {
          setStatus('failed')
          setMessage('Order data not found')
          return
        }

        const orderData = JSON.parse(orderDataString)

        // Verify payment with backend
        const response = await fetch('/api/phonepe/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            merchantTransactionId,
            orderData,
          }),
        })

        const result = await response.json()

        if (response.ok && result.success) {
          setStatus('success')
          setOrderId(result.orderId)
          
          // Clear cart and localStorage
          clearCart()
          localStorage.removeItem(`order_${merchantTransactionId}`)
          
          // Redirect to success page after 2 seconds
          setTimeout(() => {
            router.push(`/order-success?orderId=${result.orderId}&paymentId=${result.transactionId}&method=phonepe`)
          }, 2000)
        } else {
          setStatus('failed')
          setMessage(result.message || 'Payment verification failed')
          
          // Clean up localStorage
          localStorage.removeItem(`order_${merchantTransactionId}`)
        }
      } catch (error) {
        console.error('Error verifying payment:', error)
        setStatus('failed')
        setMessage('An error occurred while verifying payment')
      }
    }

    verifyPayment()
  }, [searchParams, router, clearCart])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-nature-green pt-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-xl p-8 md:p-12 text-center"
        >
          {status === 'verifying' && (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full mx-auto mb-6"
              />
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-nature-forest mb-4">
                Verifying Payment...
              </h1>
              <p className="text-gray-600">
                Please wait while we confirm your payment with PhonePe
              </p>
            </>
          )}

          {status === 'success' && (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <span className="text-4xl">✓</span>
              </motion.div>
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-green-600 mb-4">
                Payment Successful! 🎉
              </h1>
              <p className="text-gray-600 mb-4">
                Your payment has been verified successfully
              </p>
              <p className="text-sm text-gray-500">
                Redirecting to order confirmation...
              </p>
            </>
          )}

          {status === 'failed' && (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6"
              >
                <span className="text-4xl">✕</span>
              </motion.div>
              <h1 className="font-serif text-2xl md:text-3xl font-bold text-red-600 mb-4">
                Payment Failed
              </h1>
              <p className="text-gray-600 mb-6">
                {message || 'Unfortunately, your payment could not be processed'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => router.push('/checkout')}
                  className="btn-primary text-base px-8 py-3"
                >
                  Try Again
                </button>
                <button
                  onClick={() => router.push('/')}
                  className="btn-secondary text-base px-8 py-3"
                >
                  Back to Home
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}
