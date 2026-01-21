'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { db } from '@/lib/firebase'
import { doc, getDoc } from 'firebase/firestore'

interface Order {
  id: string
  items: any[]
  subtotal: number
  shipping: number
  tax: number
  total: number
  paymentMethod: string
  paymentStatus: string
  createdAt: Date
  shippingAddress: any
  userEmail: string
}

export default function InvoicePage() {
  const params = useParams()
  const router = useRouter()
  const { user, loading } = useAuth()
  const [order, setOrder] = useState<Order | null>(null)
  const [loadingOrder, setLoadingOrder] = useState(true)
  const printRef = useRef<HTMLDivElement>(null)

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
          
          if (data.userId !== user.id) {
            router.push('/orders')
            return
          }

          setOrder({
            id: orderDoc.id,
            items: data.items,
            subtotal: data.subtotal,
            shipping: data.shipping,
            tax: data.tax,
            total: data.total,
            paymentMethod: data.paymentMethod,
            paymentStatus: data.paymentStatus,
            createdAt: data.createdAt?.toDate() || new Date(),
            shippingAddress: data.shippingAddress,
            userEmail: data.userEmail || user.email || '',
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

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    window.print()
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-nature-green pt-20 print:pt-0 print:bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 print:py-8">
        {/* Header - Hidden on print */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 print:hidden"
        >
          <Link href="/orders" className="text-primary-600 hover:text-primary-700 mb-4 inline-flex items-center">
            ← Back to Orders
          </Link>
          <div className="flex justify-between items-center mt-4">
            <h1 className="font-serif text-3xl md:text-4xl font-bold text-nature-forest">
              Invoice
            </h1>
            <div className="flex gap-3">
              <button
                onClick={handleDownload}
                className="btn-secondary text-sm"
              >
                📥 Download PDF
              </button>
              <button
                onClick={handlePrint}
                className="btn-primary text-sm"
              >
                🖨️ Print Invoice
              </button>
            </div>
          </div>
        </motion.div>

        {/* Invoice Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          ref={printRef}
          className="bg-white rounded-2xl shadow-lg p-8 md:p-12 print:shadow-none print:p-8"
        >
          {/* Invoice Header */}
          <div className="flex justify-between items-start mb-8 pb-8 border-b-2 border-gray-200">
            <div>
              <h2 className="font-serif text-3xl font-bold text-nature-forest mb-2">Beautynad</h2>
              <p className="text-sm text-gray-600">Natural Beauty from Wayanad, Kerala</p>
              <p className="text-sm text-gray-600">support@beautynad.com</p>
              <p className="text-sm text-gray-600">+91 98765 43210</p>
            </div>
            <div className="text-right">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">INVOICE</h3>
              <p className="text-sm text-gray-600">
                Invoice #: <span className="font-mono font-semibold">
                  {order.id.substring(0, 8).toUpperCase()}
                </span>
              </p>
              <p className="text-sm text-gray-600">
                Date: {order.createdAt.toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>
          </div>

          {/* Bill To */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Bill To:</h4>
              <div className="text-sm text-gray-700">
                <p className="font-semibold">{order.shippingAddress.name}</p>
                <p>{order.userEmail}</p>
                <p>{order.shippingAddress.phone}</p>
                <p className="mt-2">
                  {order.shippingAddress.addressLine1}
                  {order.shippingAddress.addressLine2 && `, ${order.shippingAddress.addressLine2}`}
                </p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}
                </p>
                <p>{order.shippingAddress.pincode}</p>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Payment Details:</h4>
              <div className="text-sm text-gray-700">
                <p>
                  Payment Method:{' '}
                  <span className="font-semibold">
                    {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'PhonePe'}
                  </span>
                </p>
                <p>
                  Payment Status:{' '}
                  <span className={`font-semibold ${
                    order.paymentStatus === 'completed' ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-2 text-sm font-semibold text-gray-700">Item</th>
                  <th className="text-center py-3 px-2 text-sm font-semibold text-gray-700">Quantity</th>
                  <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700">Price</th>
                  <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700">Total</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-4 px-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-12 h-12 object-cover rounded print:hidden"
                        />
                        <span className="text-sm text-gray-900">{item.productName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-2 text-center text-sm text-gray-700">{item.quantity}</td>
                    <td className="py-4 px-2 text-right text-sm text-gray-700">₹{item.price.toFixed(2)}</td>
                    <td className="py-4 px-2 text-right text-sm font-semibold text-gray-900">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-full md:w-1/2">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-700">
                  <span>Subtotal:</span>
                  <span>₹{order.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-700">
                  <span>Shipping:</span>
                  <span>₹{order.shipping.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-700">
                  <span>Tax (GST 18%):</span>
                  <span>₹{order.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-3 border-t-2 border-gray-200">
                  <span>Total:</span>
                  <span className="text-nature-leaf">₹{order.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-gray-500 pt-8 border-t border-gray-200">
            <p className="mb-2">Thank you for shopping with Beautynad!</p>
            <p>For any queries, please contact us at support@beautynad.com</p>
          </div>
        </motion.div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body {
            background: white;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:pt-0 {
            padding-top: 0 !important;
          }
          .print\\:bg-white {
            background: white !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
          .print\\:p-8 {
            padding: 2rem !important;
          }
        }
      `}</style>
    </div>
  )
}
