'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'

interface Order {
  id: string
  status: string
  createdAt: Date
  shippingAddress: any
  items: any[]
  total: number
  trackingNumber?: string
}

export default function TrackOrderPage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading } = useAuth()
  const [order, setOrder] = useState<Order | null>(null)
  const [loadingOrder, setLoadingOrder] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    const fetchOrder = async () => {
      if (!params.orderId || !user) return

      try {
        const orderDoc = await getDoc(doc(db, 'orders', params.orderId as string))
        
        if (orderDoc.exists()) {
          const data = orderDoc.data()
          
          // Check if order belongs to user
          if (data.userId !== user.id) {
            router.push('/orders')
            return
          }

          setOrder({
            id: orderDoc.id,
            status: data.status,
            createdAt: data.createdAt?.toDate() || new Date(),
            shippingAddress: data.shippingAddress,
            items: data.items,
            total: data.total,
            trackingNumber: data.trackingNumber,
          })
        } else {
          router.push('/orders')
        }
      } catch (error) {
        console.error('Error fetching order:', error)
      } finally {
        setLoadingOrder(false)
      }
    }

    fetchOrder()
  }, [params.orderId, user, router])

  const getStatusSteps = () => {
    const steps = [
      { key: 'pending', label: 'Order Placed', icon: '📦' },
      { key: 'confirmed', label: 'Confirmed', icon: '✅' },
      { key: 'processing', label: 'Processing', icon: '⚙️' },
      { key: 'shipped', label: 'Shipped', icon: '🚚' },
      { key: 'delivered', label: 'Delivered', icon: '🎁' },
    ]

    const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
    const currentIndex = statusOrder.indexOf(order?.status || 'pending')

    return steps.map((step, index) => ({
      ...step,
      completed: index <= currentIndex,
      active: index === currentIndex,
    }))
  }

  if (loading || loadingOrder) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-nature-green pt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!order) {
    return null
  }

  const statusSteps = getStatusSteps()

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-nature-green pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link href="/orders" className="text-primary-600 hover:text-primary-700 mb-4 inline-flex items-center">
            ← Back to Orders
          </Link>
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-nature-forest mt-2">
            Track Your Order
          </h1>
          <p className="text-gray-600 mt-2">
            Order ID: <span className="font-mono font-semibold">#{order.id.substring(0, 8).toUpperCase()}</span>
          </p>
        </motion.div>

        {/* Order Status Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-6"
        >
          <h2 className="font-semibold text-xl text-gray-900 mb-6">Order Status</h2>
          
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-8 left-0 right-0 h-1 bg-gray-200 hidden md:block">
              <div 
                className="h-full bg-green-500 transition-all duration-500"
                style={{ 
                  width: `${(statusSteps.filter(s => s.completed).length - 1) / (statusSteps.length - 1) * 100}%` 
                }}
              />
            </div>

            {/* Steps */}
            <div className="relative grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-0">
              {statusSteps.map((step, index) => (
                <div key={step.key} className="flex flex-col items-center text-center">
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl mb-3 relative z-10 ${
                      step.completed
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {step.icon}
                  </motion.div>
                  <p className={`text-sm font-semibold ${
                    step.active ? 'text-green-600' : step.completed ? 'text-gray-900' : 'text-gray-400'
                  }`}>
                    {step.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tracking Number */}
          {order.trackingNumber && (
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600">Tracking Number</p>
              <p className="font-mono font-semibold text-gray-900">{order.trackingNumber}</p>
            </div>
          )}

          {/* Estimated Delivery */}
          <div className="mt-6 p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600">Estimated Delivery</p>
            <p className="font-semibold text-gray-900">
              {new Date(order.createdAt.getTime() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
        </motion.div>

        {/* Shipping Address */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6 md:p-8 mb-6"
        >
          <h2 className="font-semibold text-xl text-gray-900 mb-4">Shipping Address</h2>
          <div className="text-gray-700">
            <p className="font-semibold">{order.shippingAddress.name}</p>
            <p>{order.shippingAddress.phone}</p>
            <p className="mt-2">
              {order.shippingAddress.addressLine1}
              {order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}
            </p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
            </p>
          </div>
        </motion.div>

        {/* Order Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg p-6 md:p-8"
        >
          <h2 className="font-semibold text-xl text-gray-900 mb-4">Order Items</h2>
          <div className="space-y-4">
            {order.items.map((item, index) => (
              <div key={index} className="flex gap-4 pb-4 border-b last:border-b-0">
                <img
                  src={item.productImage}
                  alt={item.productName}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">₹{item.price}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-6 border-t">
            <div className="flex justify-between text-xl font-bold">
              <span>Total</span>
              <span className="text-nature-leaf">₹{order.total}</span>
            </div>
          </div>
        </motion.div>

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 text-center text-gray-600"
        >
          <p>Need help with your order?</p>
          <Link href="/contact" className="text-primary-600 hover:underline font-semibold">
            Contact Support
          </Link>
        </motion.div>
      </div>
    </div>
  )
}
