'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'

// Mock order data structure (will be replaced with real Firestore data)
interface OrderItem {
  productId: string
  productName: string
  productImage: string
  quantity: number
  price: number
}

interface Order {
  id: string
  items: OrderItem[]
  subtotal: number
  shipping: number
  tax: number
  total: number
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  paymentStatus: 'pending' | 'completed' | 'failed'
  shippingAddress: {
    name: string
    phone: string
    addressLine1: string
    city: string
    state: string
    pincode: string
  }
  trackingNumber?: string
  createdAt: Date
  updatedAt: Date
}

export default function OrdersPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?redirect=/orders')
    }
  }, [user, loading, router])

  // Handle reorder
  const handleReorder = (order: Order) => {
    // Add items back to cart and redirect to cart
    const itemsToAdd = order.items.map(item => ({
      id: item.productId,
      name: item.productName,
      image: item.productImage,
      quantity: item.quantity,
      price: item.price,
    }))
    
    // Store items in localStorage for cart
    localStorage.setItem('reorder_items', JSON.stringify(itemsToAdd))
    router.push('/cart')
  }

  // Fetch orders (mock for now)
  useEffect(() => {
    if (user) {
      const fetchOrders = async () => {
        try {
          const { collection, query, where, getDocs, orderBy } = await import('firebase/firestore')
          
          // Query orders for this user
          const ordersQuery = query(
            collection(db, 'orders'),
            where('userId', '==', user.id),
            orderBy('createdAt', 'desc')
          )
          
          const querySnapshot = await getDocs(ordersQuery)
          const fetchedOrders: Order[] = []
          
          querySnapshot.forEach((doc) => {
            const data = doc.data()
            fetchedOrders.push({
              id: doc.id,
              items: data.items || [],
              subtotal: data.subtotal || 0,
              shipping: data.shipping || 0,
              tax: data.tax || 0,
              total: data.total || 0,
              status: data.status || 'pending',
              paymentStatus: data.paymentStatus || 'pending',
              shippingAddress: data.shippingAddress,
              trackingNumber: data.trackingNumber,
              createdAt: data.createdAt?.toDate() || new Date(),
              updatedAt: data.updatedAt?.toDate() || new Date(),
            })
          })
          
          setOrders(fetchedOrders)
        } catch (error) {
          console.error('Error fetching orders:', error)
        } finally {
          setLoadingOrders(false)
        }
      }

      fetchOrders()
    }
  }, [user])

  if (loading || loadingOrders) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-white pt-20">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">📦</div>
          <p className="text-gray-600">Loading your orders...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect
  }

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'processing':
        return 'bg-purple-100 text-purple-800'
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800'
      case 'delivered':
        return 'bg-green-100 text-green-800'
      case 'cancelled':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return '⏳'
      case 'confirmed':
        return '✓'
      case 'processing':
        return '🔄'
      case 'shipped':
        return '🚚'
      case 'delivered':
        return '✅'
      case 'cancelled':
        return '❌'
      default:
        return '📦'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white pt-24 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-nature-forest mb-2">
            My Orders
          </h1>
          <p className="text-gray-600">Track and manage your orders</p>
        </div>

        {/* Orders List */}
        {orders.length === 0 ? (
          // Empty State
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-md p-12 text-center"
          >
            <div className="text-8xl mb-6">📦</div>
            <h2 className="font-serif text-2xl font-bold text-gray-900 mb-4">
              No Orders Yet
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Looks like you haven't placed any orders yet. Start shopping to see your order history here!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products" className="btn-primary">
                Browse Products 🌿
              </Link>
              <Link href="/profile" className="btn-secondary">
                Back to Profile
              </Link>
            </div>
          </motion.div>
        ) : (
          // Orders Grid
          <div className="space-y-6">
            {orders.map((order, index) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-md overflow-hidden"
              >
                {/* Order Header */}
                <div className="bg-gradient-to-r from-primary-50 to-nature-green p-4 sm:p-6 border-b border-gray-200">
                  <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="font-semibold text-lg text-gray-900">
                          Order #{order.id}
                        </h3>
                        <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)} {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                      {order.trackingNumber && (
                        <p className="text-sm text-gray-600">
                          Tracking: <span className="font-mono font-semibold">{order.trackingNumber}</span>
                        </p>
                      )}
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-2xl font-bold text-nature-leaf">₹{order.total}</p>
                      <p className="text-sm text-gray-600">{order.items.length} item(s)</p>
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-4 sm:p-6">
                  <div className="space-y-4 mb-6">
                    {order.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex gap-4">
                        <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                          <img
                            src={item.productImage}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 truncate">{item.productName}</h4>
                          <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          <p className="text-sm font-semibold text-nature-leaf mt-1">
                            ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Summary */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Subtotal</span>
                        <span className="font-semibold">₹{order.subtotal}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Shipping</span>
                        <span className="font-semibold">
                          {order.shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${order.shipping}`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tax (GST 18%)</span>
                        <span className="font-semibold">₹{order.tax}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold pt-2 border-t border-gray-200">
                        <span>Total</span>
                        <span className="text-nature-leaf">₹{order.total}</span>
                      </div>
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                    <h5 className="font-semibold text-gray-900 mb-2">Shipping Address</h5>
                    <p className="text-sm text-gray-700">{order.shippingAddress.name}</p>
                    <p className="text-sm text-gray-600">{order.shippingAddress.phone}</p>
                    <p className="text-sm text-gray-600 mt-1">
                      {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, 
                      {order.shippingAddress.state} - {order.shippingAddress.pincode}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 mt-6">
                    <button 
                      onClick={() => router.push(`/track-order/${order.id}`)}
                      className="flex-1 btn-primary text-sm"
                    >
                      Track Order
                    </button>
                    <button 
                      onClick={() => router.push(`/invoice/${order.id}`)}
                      className="flex-1 btn-secondary text-sm"
                    >
                      View Invoice
                    </button>
                    {order.status === 'delivered' && (
                      <button 
                        onClick={() => handleReorder(order)}
                        className="flex-1 btn-secondary text-sm"
                      >
                        Reorder
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
