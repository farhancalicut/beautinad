'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'
import { collection, getDocs, doc, updateDoc, orderBy, query } from 'firebase/firestore'

interface OrderItem {
  productId: string
  productName: string
  productImage: string
  quantity: number
  price: number
}

interface Order {
  id: string
  userId: string
  userEmail: string
  items: OrderItem[]
  total: number
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  paymentStatus: string
  paymentMethod: string
  shippingAddress: any
  trackingNumber?: string
  createdAt: Date
}

export default function AdminOrdersPage() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [filter, setFilter] = useState<string>('all')
  const [editingOrder, setEditingOrder] = useState<string | null>(null)
  const [editStatus, setEditStatus] = useState<string>('')
  const [editTracking, setEditTracking] = useState<string>('')
  const [updating, setUpdating] = useState(false)

  // Admin check - must match your login email
  const ADMIN_EMAILS = ['admin@beautynad.com', 'muhammedfar*****@gmail.com']
  const isAdmin = user && ADMIN_EMAILS.includes(user.email || '')

  console.log('Current user email:', user?.email)
  console.log('Is admin:', isAdmin)

  useEffect(() => {
    console.log('Auth check - loading:', loading, 'user:', user?.email, 'isAdmin:', isAdmin)
    
    if (!loading && !user) {
      console.log('No user, redirecting to login')
      router.push('/login?redirect=/admin/orders')
    } else if (!loading && user && !isAdmin) {
      console.log('User not admin, redirecting to home')
      router.push('/')
    }
  }, [user, loading, isAdmin, router])

  useEffect(() => {
    const fetchOrders = async () => {
      if (!isAdmin) return

      try {
        const ordersQuery = query(
          collection(db, 'orders'),
          orderBy('createdAt', 'desc')
        )
        const querySnapshot = await getDocs(ordersQuery)
        
        console.log('Total orders found:', querySnapshot.size)
        
        const fetchedOrders: Order[] = []
        querySnapshot.forEach((doc) => {
          const data = doc.data()
          console.log('Order data:', data)
          fetchedOrders.push({
            id: doc.id,
            userId: data.userId,
            userEmail: data.userEmail || '',
            items: data.items || [],
            total: data.total || 0,
            status: data.status || 'pending',
            paymentStatus: data.paymentStatus || 'pending',
            paymentMethod: data.paymentMethod || 'cod',
            shippingAddress: data.shippingAddress,
            trackingNumber: data.trackingNumber,
            createdAt: data.createdAt?.toDate() || new Date(),
          })
        })

        console.log('Fetched orders:', fetchedOrders)
        setOrders(fetchedOrders)
      } catch (error) {
        console.error('Error fetching orders:', error)
      } finally {
        setLoadingOrders(false)
      }
    }

    fetchOrders()
  }, [isAdmin])

  const handleUpdateOrder = async (orderId: string) => {
    setUpdating(true)
    try {
      const orderRef = doc(db, 'orders', orderId)
      const updateData: any = {
        status: editStatus,
        updatedAt: new Date(),
      }

      if (editTracking) {
        updateData.trackingNumber = editTracking
      }

      await updateDoc(orderRef, updateData)

      // Update local state
      setOrders(orders.map(order => 
        order.id === orderId 
          ? { ...order, status: editStatus as any, trackingNumber: editTracking || order.trackingNumber }
          : order
      ))

      setEditingOrder(null)
      alert('Order updated successfully!')
    } catch (error) {
      console.error('Error updating order:', error)
      alert('Failed to update order')
    } finally {
      setUpdating(false)
    }
  }

  const startEditing = (order: Order) => {
    setEditingOrder(order.id)
    setEditStatus(order.status)
    setEditTracking(order.trackingNumber || '')
  }

  const cancelEditing = () => {
    setEditingOrder(null)
    setEditStatus('')
    setEditTracking('')
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-purple-100 text-purple-800'
      case 'shipped': return 'bg-indigo-100 text-indigo-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter)

  if (loading || loadingOrders) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-nature-green pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-nature-green pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link href="/admin" className="text-primary-600 hover:text-primary-700 mb-4 inline-flex items-center">
            ← Back to Dashboard
          </Link>
          <h1 className="font-serif text-4xl font-bold text-nature-forest mt-2">
            📋 Manage Orders
          </h1>
          <p className="text-gray-600 mt-2">View and update customer orders</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg p-4 mb-6"
        >
          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                  filter === status
                    ? 'bg-nature-forest text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
                {status !== 'all' && (
                  <span className="ml-2">
                    ({orders.filter(o => o.status === status).length})
                  </span>
                )}
                {status === 'all' && (
                  <span className="ml-2">({orders.length})</span>
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl shadow-lg p-12 text-center"
            >
              <div className="text-6xl mb-4">📦</div>
              <p className="text-xl text-gray-600">No orders found</p>
            </motion.div>
          ) : (
            <AnimatePresence>
              {filteredOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-xl shadow-lg p-6"
                >
                  {/* Order Header */}
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-4 pb-4 border-b">
                    <div>
                      <p className="text-sm text-gray-500">Order ID</p>
                      <p className="font-mono font-semibold">#{order.id.substring(0, 8).toUpperCase()}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {order.createdAt.toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Customer</p>
                      <p className="font-semibold">{order.shippingAddress.name}</p>
                      <p className="text-sm text-gray-600">{order.userEmail}</p>
                      <p className="text-sm text-gray-600">{order.shippingAddress.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Payment</p>
                      <p className="font-semibold">
                        {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'PhonePe'}
                      </p>
                      <p className={`text-sm ${order.paymentStatus === 'completed' ? 'text-green-600' : 'text-yellow-600'}`}>
                        {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="text-2xl font-bold text-nature-leaf">₹{order.total}</p>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Items ({order.items.length})</p>
                    <div className="space-y-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-sm">
                          <img src={item.productImage} alt={item.productName} className="w-12 h-12 object-cover rounded" />
                          <div className="flex-1">
                            <p className="font-medium">{item.productName}</p>
                            <p className="text-gray-600">Qty: {item.quantity} × ₹{item.price}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Address */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-semibold text-gray-700 mb-1">Shipping Address</p>
                    <p className="text-sm text-gray-600">
                      {order.shippingAddress.addressLine1}, {order.shippingAddress.city}, 
                      {order.shippingAddress.state} - {order.shippingAddress.pincode}
                    </p>
                  </div>

                  {/* Status & Actions */}
                  {editingOrder === order.id ? (
                    <div className="space-y-3 p-4 bg-blue-50 rounded-lg">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Order Status</label>
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nature-leaf focus:border-transparent"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Tracking Number (Optional)
                        </label>
                        <input
                          type="text"
                          value={editTracking}
                          onChange={(e) => setEditTracking(e.target.value)}
                          placeholder="Enter tracking number"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-nature-leaf focus:border-transparent"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateOrder(order.id)}
                          disabled={updating}
                          className="btn-primary flex-1 disabled:opacity-50"
                        >
                          {updating ? 'Updating...' : 'Save Changes'}
                        </button>
                        <button
                          onClick={cancelEditing}
                          disabled={updating}
                          className="btn-secondary flex-1"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                        {order.trackingNumber && (
                          <span className="text-sm text-gray-600">
                            📦 Tracking: <span className="font-mono font-semibold">{order.trackingNumber}</span>
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => startEditing(order)}
                        className="btn-secondary text-sm"
                      >
                        ✏️ Edit Order
                      </button>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  )
}
