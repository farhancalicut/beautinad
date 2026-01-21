'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Address } from '@/types'

type CheckoutStep = 'address' | 'review' | 'payment'

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, getCartTotal, clearCart } = useCart()
  const { user } = useAuth()
  
  const [currentStep, setCurrentStep] = useState<CheckoutStep>('address')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showSavedAddresses, setShowSavedAddresses] = useState(true)
  const [selectedSavedAddress, setSelectedSavedAddress] = useState<Address | null>(null)
  
  // Form state
  const [shippingAddress, setShippingAddress] = useState<Address>({
    id: '',
    name: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false
  })
  
  const [billingAddressSame, setBillingAddressSame] = useState(true)
  const [billingAddress, setBillingAddress] = useState<Address>({ ...shippingAddress })
  const [paymentMethod, setPaymentMethod] = useState<'phonepe' | 'cod'>('phonepe')
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0 && !isProcessing) {
      router.push('/cart')
    }
  }, [cart, router, isProcessing])

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const shipping = subtotal >= 999 ? 0 : 50
  const tax = Math.round(subtotal * 0.18)
  const total = subtotal + shipping + tax

  // Validation
  const validateAddress = (address: Address, prefix: string = ''): boolean => {
    const newErrors: Record<string, string> = {}
    
    if (!address.name.trim()) newErrors[`${prefix}name`] = 'Full name is required'
    if (!address.phone.trim()) newErrors[`${prefix}phone`] = 'Phone number is required'
    else if (!/^[6-9]\d{9}$/.test(address.phone)) newErrors[`${prefix}phone`] = 'Invalid phone number'
    if (!address.addressLine1.trim()) newErrors[`${prefix}addressLine1`] = 'Address is required'
    if (!address.city.trim()) newErrors[`${prefix}city`] = 'City is required'
    if (!address.state.trim()) newErrors[`${prefix}state`] = 'State is required'
    if (!address.pincode.trim()) newErrors[`${prefix}pincode`] = 'Pincode is required'
    else if (!/^\d{6}$/.test(address.pincode)) newErrors[`${prefix}pincode`] = 'Invalid pincode'

    setErrors(prev => ({ ...prev, ...newErrors }))
    return Object.keys(newErrors).length === 0
  }

  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const isShippingValid = validateAddress(shippingAddress, 'shipping_')
    const isBillingValid = billingAddressSame || validateAddress(billingAddress, 'billing_')
    
    if (isShippingValid && isBillingValid) {
      setCurrentStep('review')
      window.scrollTo(0, 0)
    }
  }

  const handlePlaceOrder = async () => {
    if (paymentMethod === 'cod') {
      // Handle Cash on Delivery
      await handleCODOrder()
    } else {
      // Handle PhonePe payment
      await handlePhonePePayment()
    }
  }

  const handleCODOrder = async () => {
    setIsProcessing(true)
    
    try {
      // Create order in Firestore with COD
      const orderData = {
        userId: user?.id || 'guest',
        userEmail: user?.email || '',
        items: cart.map(item => ({
          productId: item.id,
          productName: item.name,
          productImage: item.images[0],
          quantity: item.quantity,
          price: item.price,
        })),
        shippingAddress: {
          name: shippingAddress.name,
          phone: shippingAddress.phone,
          addressLine1: shippingAddress.addressLine1,
          addressLine2: shippingAddress.addressLine2,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.pincode,
        },
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        total: total,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      const orderRef = await addDoc(collection(db, 'orders'), orderData)
      
      // Clear cart and redirect
      clearCart()
      router.push(`/order-success?orderId=${orderRef.id}&method=cod`)
    } catch (error) {
      console.error('COD order error:', error)
      alert('Failed to place order. Please try again.')
      setIsProcessing(false)
    }
  }

  const handlePhonePePayment = async () => {
    setIsProcessing(true)

    try {
      // Generate unique transaction ID
      const merchantTransactionId = `TXN${Date.now()}`
      const merchantUserId = user?.id || `GUEST${Date.now()}`

      // Step 1: Create PhonePe payment
      const paymentResponse = await fetch('/api/phonepe/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: total,
          merchantTransactionId,
          merchantUserId,
          mobileNumber: shippingAddress.phone,
        }),
      })

      if (!paymentResponse.ok) {
        throw new Error('Failed to create PhonePe payment')
      }

      const { paymentUrl, merchantTransactionId: txnId } = await paymentResponse.json()

      // Step 2: Store order data temporarily (we'll save after payment confirmation)
      const orderData = {
        userId: user?.id || 'guest',
        userEmail: user?.email || '',
        items: cart.map(item => ({
          productId: item.id,
          productName: item.name,
          productImage: item.images[0],
          quantity: item.quantity,
          price: item.price,
        })),
        shippingAddress: {
          name: shippingAddress.name,
          phone: shippingAddress.phone,
          addressLine1: shippingAddress.addressLine1,
          addressLine2: shippingAddress.addressLine2,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.pincode,
        },
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        total: total,
        paymentMethod: 'phonepe',
      }

      // Store order data in localStorage to retrieve after payment
      localStorage.setItem(`order_${txnId}`, JSON.stringify(orderData))

      // Step 3: Redirect to PhonePe payment page
      window.location.href = paymentUrl

    } catch (error) {
      console.error('PhonePe payment error:', error)
      alert('Failed to initiate payment. Please try again.')
      setIsProcessing(false)
    }
  }

  const steps = [
    { id: 'address', label: 'Address', icon: '📍' },
    { id: 'review', label: 'Review', icon: '📋' },
    { id: 'payment', label: 'Payment', icon: '💳' }
  ]

  const currentStepIndex = steps.findIndex(s => s.id === currentStep)

  if (cart.length === 0 && !isProcessing) {
    return null // Will redirect
  }

  return (
    <div className="min-h-screen bg-primary-100 pt-20 md:pt-24 pb-24 md:pb-12 px-4">
      <div className="max-w-7xl mx-auto py-6 md:py-8">
        {/* Header */}
        <div className="text-center mb-6 md:mb-8">
          <h1 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold text-nature-forest mb-2">
            Checkout
          </h1>
          <p className="text-sm md:text-base text-gray-600">Complete your order in a few simple steps</p>
        </div>

        {/* Progress Steps - Mobile & Desktop */}
        <div className="mb-6 md:mb-8">
          <div className="flex justify-center items-center gap-1 md:gap-2 lg:gap-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                {/* Step Circle */}
                <div className="flex flex-col items-center">
                  <motion.div
                    initial={false}
                    animate={{
                      scale: index === currentStepIndex ? 1.1 : 1
                    }}
                    className={`w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center text-base md:text-lg lg:text-xl transition-colors
                      ${index <= currentStepIndex ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}
                  >
                    {index < currentStepIndex ? '✓' : step.icon}
                  </motion.div>
                  <span className={`text-xs md:text-sm mt-1 md:mt-2 font-semibold ${index <= currentStepIndex ? 'text-nature-forest' : 'text-gray-400'}`}>
                    {step.label}
                  </span>
                </div>
                
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 md:w-12 lg:w-20 h-1 mx-1 md:mx-2 transition-colors ${index < currentStepIndex ? 'bg-green-500' : 'bg-gray-200'}`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {/* STEP 1: Address Form */}
              {currentStep === 'address' && (
                <motion.div
                  key="address"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 lg:p-8"
                >
                  <h2 className="font-serif text-xl md:text-2xl font-bold text-nature-forest mb-4 md:mb-6">
                    Shipping Address
                  </h2>

                  {/* Saved Addresses Section */}
                  {user && user.addresses && user.addresses.length > 0 && showSavedAddresses && (
                    <div className="mb-6 p-4 bg-primary-50 rounded-lg border border-primary-200">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-gray-900">Select Saved Address</h3>
                        <button
                          type="button"
                          onClick={() => setShowSavedAddresses(false)}
                          className="text-sm text-primary-600 hover:text-primary-700 font-semibold"
                        >
                          + Add New Address
                        </button>
                      </div>
                      <div className="space-y-3">
                        {user.addresses.map((address) => (
                          <div
                            key={address.id}
                            onClick={() => {
                              setSelectedSavedAddress(address)
                              setShippingAddress(address)
                            }}
                            className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                              selectedSavedAddress?.id === address.id
                                ? 'border-nature-leaf bg-nature-green shadow-md'
                                : 'border-gray-200 hover:border-primary-300'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold text-gray-900">{address.name}</h4>
                                  {address.isDefault && (
                                    <span className="text-xs bg-nature-leaf text-white px-2 py-0.5 rounded-full">
                                      Default
                                    </span>
                                  )}
                                </div>
                                <p className="text-sm text-gray-700 mb-1">📱 {address.phone}</p>
                                <p className="text-sm text-gray-600">
                                  {address.addressLine1}
                                  {address.addressLine2 && `, ${address.addressLine2}`}
                                  <br />
                                  {address.city}, {address.state} - {address.pincode}
                                </p>
                              </div>
                              {selectedSavedAddress?.id === address.id && (
                                <div className="text-nature-leaf text-2xl ml-2">✓</div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Show "Use Saved Address" button if user entered new address */}
                  {user && user.addresses && user.addresses.length > 0 && !showSavedAddresses && (
                    <button
                      type="button"
                      onClick={() => setShowSavedAddresses(true)}
                      className="mb-6 text-sm text-primary-600 hover:text-primary-700 font-semibold"
                    >
                      ← Use Saved Address
                    </button>
                  )}
                  
                  <form onSubmit={handleAddressSubmit} className="space-y-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.name}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 
                          ${errors.shipping_name ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="Enter your full name"
                      />
                      {errors.shipping_name && <p className="text-red-500 text-sm mt-1">{errors.shipping_name}</p>}
                    </div>

                    {/* Phone Number */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={shippingAddress.phone}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value.replace(/\D/g, '') })}
                        maxLength={10}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
                          ${errors.shipping_phone ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="10-digit mobile number"
                      />
                      {errors.shipping_phone && <p className="text-red-500 text-sm mt-1">{errors.shipping_phone}</p>}
                    </div>

                    {/* Address Line 1 */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Address Line 1 *
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.addressLine1}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, addressLine1: e.target.value })}
                        className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
                          ${errors.shipping_addressLine1 ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder="House No., Building Name"
                      />
                      {errors.shipping_addressLine1 && <p className="text-red-500 text-sm mt-1">{errors.shipping_addressLine1}</p>}
                    </div>

                    {/* Address Line 2 */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Address Line 2
                      </label>
                      <input
                        type="text"
                        value={shippingAddress.addressLine2}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, addressLine2: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Road name, Area, Colony"
                      />
                    </div>

                    {/* City, State, Pincode */}
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.city}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
                            ${errors.shipping_city ? 'border-red-500' : 'border-gray-300'}`}
                          placeholder="City"
                        />
                        {errors.shipping_city && <p className="text-red-500 text-sm mt-1">{errors.shipping_city}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          State *
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.state}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
                            ${errors.shipping_state ? 'border-red-500' : 'border-gray-300'}`}
                          placeholder="State"
                        />
                        {errors.shipping_state && <p className="text-red-500 text-sm mt-1">{errors.shipping_state}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Pincode *
                        </label>
                        <input
                          type="text"
                          value={shippingAddress.pincode}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, pincode: e.target.value.replace(/\D/g, '') })}
                          maxLength={6}
                          className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
                            ${errors.shipping_pincode ? 'border-red-500' : 'border-gray-300'}`}
                          placeholder="6-digit pincode"
                        />
                        {errors.shipping_pincode && <p className="text-red-500 text-sm mt-1">{errors.shipping_pincode}</p>}
                      </div>
                    </div>

                    {/* Billing Address Same */}
                    <div className="flex items-center gap-3 py-4">
                      <input
                        type="checkbox"
                        id="billingSame"
                        checked={billingAddressSame}
                        onChange={(e) => {
                          setBillingAddressSame(e.target.checked)
                          if (e.target.checked) {
                            setBillingAddress({ ...shippingAddress })
                          }
                        }}
                        className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-2 focus:ring-primary-500"
                      />
                      <label htmlFor="billingSame" className="text-sm font-medium text-gray-700 cursor-pointer">
                        Billing address is same as shipping address
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="w-full btn-primary text-lg py-4 mt-6"
                    >
                      Continue to Review →
                    </button>
                  </form>
                </motion.div>
              )}

              {/* STEP 2: Order Review */}
              {currentStep === 'review' && (
                <motion.div
                  key="review"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-xl shadow-sm p-6 md:p-8"
                >
                  <h2 className="font-serif text-2xl font-bold text-nature-forest mb-6">
                    Review Your Order
                  </h2>

                  {/* Shipping Address Review */}
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">Shipping Address</h3>
                      <button
                        onClick={() => setCurrentStep('address')}
                        className="text-primary-600 text-sm font-semibold hover:text-primary-700"
                      >
                        Edit
                      </button>
                    </div>
                    <p className="text-gray-700">{shippingAddress.name}</p>
                    <p className="text-gray-600 text-sm">{shippingAddress.phone}</p>
                    <p className="text-gray-600 text-sm mt-2">
                      {shippingAddress.addressLine1}, {shippingAddress.addressLine2}
                      <br />
                      {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.pincode}
                    </p>
                  </div>

                  {/* Order Items */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Order Items ({cart.length})</h3>
                    <div className="space-y-4">
                      {cart.map((item) => (
                        <div key={item.id} className="flex gap-4 pb-4 border-b border-gray-200 last:border-0">
                          <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                            {item.images && item.images[0] ? (
                              <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl">🌿</div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 truncate">{item.name}</h4>
                            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                            <p className="text-sm font-semibold text-nature-leaf mt-1">
                              ₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method Selection */}
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-4">Payment Method</h3>
                    <div className="space-y-3">
                      <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                        style={{ borderColor: paymentMethod === 'phonepe' ? '#10b981' : '#e5e7eb' }}>
                        <input
                          type="radio"
                          name="payment"
                          value="phonepe"
                          checked={paymentMethod === 'phonepe'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'phonepe')}
                          className="w-5 h-5"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">� PhonePe Payment</div>
                          <div className="text-sm text-gray-600">UPI, Credit/Debit Card, Net Banking, Wallets</div>
                        </div>
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-semibold">
                          Recommended
                        </span>
                      </label>

                      <label className="flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                        style={{ borderColor: paymentMethod === 'cod' ? '#10b981' : '#e5e7eb' }}>
                        <input
                          type="radio"
                          name="payment"
                          value="cod"
                          checked={paymentMethod === 'cod'}
                          onChange={(e) => setPaymentMethod(e.target.value as 'cod')}
                          className="w-5 h-5"
                        />
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">💵 Cash on Delivery</div>
                          <div className="text-sm text-gray-600">Pay when you receive</div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 mt-6">
                    <button
                      onClick={() => setCurrentStep('address')}
                      className="flex-1 btn-secondary text-lg py-4"
                    >
                      ← Back
                    </button>
                    <button
                      onClick={handlePlaceOrder}
                      disabled={isProcessing}
                      className="flex-1 btn-primary text-lg py-4 disabled:opacity-50"
                    >
                      {isProcessing ? 'Processing...' : `Place Order - ₹${total}`}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
              <h3 className="font-serif text-xl font-bold text-nature-forest mb-4">
                Order Summary
              </h3>

              <div className="space-y-3 mb-4 pb-4 border-b border-gray-200">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal ({cart.length} items)</span>
                  <span className="font-semibold">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span className="font-semibold">
                    {shipping === 0 ? (
                      <span className="text-green-600">FREE</span>
                    ) : (
                      `₹${shipping}`
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax (GST 18%)</span>
                  <span className="font-semibold">₹{tax}</span>
                </div>
              </div>

              <div className="flex justify-between items-center mb-6">
                <span className="text-lg font-bold text-gray-900">Total</span>
                <span className="text-2xl font-bold text-nature-leaf">₹{total}</span>
              </div>

              {/* Free Shipping Indicator */}
              {subtotal < 999 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-blue-800">
                    <strong>💡 Tip:</strong> Add ₹{999 - subtotal} more for FREE shipping!
                  </p>
                </div>
              )}

              {/* Trust Badges */}
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  <span>Secure Payment</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  <span>7-Day Returns</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  <span>100% Natural Products</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  <span>From Wayanad, Kerala</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Fixed Bottom Bar (visible only on address and review steps) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 lg:hidden shadow-lg z-40">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm text-gray-600">Total Amount</p>
            <p className="text-2xl font-bold text-nature-leaf">₹{total}</p>
          </div>
          {currentStep === 'address' && (
            <button
              onClick={handleAddressSubmit}
              className="btn-primary px-8 py-3 text-base"
            >
              Continue →
            </button>
          )}
          {currentStep === 'review' && (
            <button
              onClick={handlePlaceOrder}
              disabled={isProcessing}
              className="btn-primary px-8 py-3 text-base disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : 'Place Order'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
