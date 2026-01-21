'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import AddressModal from '@/components/AddressModal'
import type { Address } from '@/types'
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore'
import { db } from '@/lib/firebase'

type TabType = 'profile' | 'orders' | 'addresses'

export default function ProfilePage() {
  const router = useRouter()
  const { user, loading, updateUserProfile, signOut } = useAuth()
  
  const [activeTab, setActiveTab] = useState<TabType>('profile')
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  
  // Address modal state
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | undefined>(undefined)
  const [addresses, setAddresses] = useState<Address[]>([])
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    displayName: '',
    email: '',
    phone: ''
  })

  // Redirect if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login?redirect=/profile')
    }
  }, [user, loading, router])

  // Initialize profile data
  useEffect(() => {
    if (user) {
      setProfileData({
        displayName: user.displayName || '',
        email: user.email || '',
        phone: user.phone || ''
      })
      // Load addresses from user data
      setAddresses(user.addresses || [])
    }
  }, [user])

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      await updateUserProfile({
        displayName: profileData.displayName,
        phone: profileData.phone
      })
      setMessage({ type: 'success', text: 'Profile updated successfully!' })
      setIsEditing(false)
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile' })
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push('/')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  // Address management functions
  const handleAddAddress = () => {
    setEditingAddress(undefined)
    setIsAddressModalOpen(true)
  }

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address)
    setIsAddressModalOpen(true)
  }

  const handleSaveAddress = async (addressData: Omit<Address, 'id'>) => {
    if (!user) return

    try {
      const userRef = doc(db, 'users', user.id)
      
      if (editingAddress) {
        // Update existing address
        const updatedAddresses = addresses.map(addr =>
          addr.id === editingAddress.id
            ? { ...addressData, id: editingAddress.id }
            : addressData.isDefault
            ? { ...addr, isDefault: false } // Unset other defaults
            : addr
        )
        
        await updateDoc(userRef, { addresses: updatedAddresses })
        setAddresses(updatedAddresses)
        setMessage({ type: 'success', text: 'Address updated successfully!' })
      } else {
        // Add new address
        const newAddress: Address = {
          ...addressData,
          id: Date.now().toString()
        }
        
        let updatedAddresses = [...addresses, newAddress]
        
        // If this is the first address or set as default, make it default
        if (updatedAddresses.length === 1 || newAddress.isDefault) {
          updatedAddresses = updatedAddresses.map(addr =>
            addr.id === newAddress.id
              ? { ...addr, isDefault: true }
              : { ...addr, isDefault: false }
          )
        }
        
        await updateDoc(userRef, { addresses: updatedAddresses })
        setAddresses(updatedAddresses)
        setMessage({ type: 'success', text: 'Address added successfully!' })
      }
      
      setIsAddressModalOpen(false)
      setEditingAddress(undefined)
    } catch (error) {
      console.error('Error saving address:', error)
      setMessage({ type: 'error', text: 'Failed to save address' })
      throw error
    }
  }

  const handleDeleteAddress = async (addressId: string) => {
    if (!user) return
    
    if (!confirm('Are you sure you want to delete this address?')) {
      return
    }

    try {
      const updatedAddresses = addresses.filter(addr => addr.id !== addressId)
      
      // If deleted address was default, make first address default
      if (updatedAddresses.length > 0) {
        const wasDefault = addresses.find(addr => addr.id === addressId)?.isDefault
        if (wasDefault) {
          updatedAddresses[0].isDefault = true
        }
      }
      
      const userRef = doc(db, 'users', user.id)
      await updateDoc(userRef, { addresses: updatedAddresses })
      setAddresses(updatedAddresses)
      setMessage({ type: 'success', text: 'Address deleted successfully!' })
    } catch (error) {
      console.error('Error deleting address:', error)
      setMessage({ type: 'error', text: 'Failed to delete address' })
    }
  }

  const handleSetDefaultAddress = async (addressId: string) => {
    if (!user) return

    try {
      const updatedAddresses = addresses.map(addr => ({
        ...addr,
        isDefault: addr.id === addressId
      }))
      
      const userRef = doc(db, 'users', user.id)
      await updateDoc(userRef, { addresses: updatedAddresses })
      setAddresses(updatedAddresses)
      setMessage({ type: 'success', text: 'Default address updated!' })
    } catch (error) {
      console.error('Error setting default address:', error)
      setMessage({ type: 'error', text: 'Failed to update default address' })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-white pt-20">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">🌿</div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect
  }

  const tabs = [
    { id: 'profile' as TabType, label: 'Profile', icon: '👤' },
    { id: 'orders' as TabType, label: 'Orders', icon: '📦' },
    { id: 'addresses' as TabType, label: 'Addresses', icon: '📍' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white pt-24 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl md:text-4xl font-bold text-nature-forest mb-2">
            My Account
          </h1>
          <p className="text-gray-600">Manage your profile, orders, and addresses</p>
        </div>

        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-md p-6 mb-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  className="w-20 h-20 rounded-full border-4 border-primary-200"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 text-white flex items-center justify-center text-3xl font-bold">
                  {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h2 className="font-serif text-2xl font-bold text-gray-900">{user.displayName}</h2>
              <p className="text-gray-600">{user.email}</p>
              {user.phone && <p className="text-sm text-gray-500">📱 {user.phone}</p>}
            </div>

            {/* Sign Out Button */}
            <button
              onClick={handleSignOut}
              className="btn-secondary text-sm whitespace-nowrap"
            >
              🚪 Sign Out
            </button>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">
          {/* Tab Headers */}
          <div className="border-b border-gray-200">
            <div className="flex overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id)
                    setIsEditing(false)
                    setMessage(null)
                  }}
                  className={`flex-1 min-w-[120px] px-6 py-4 font-semibold text-sm sm:text-base transition-colors relative
                    ${activeTab === tab.id 
                      ? 'text-nature-forest bg-primary-50' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-1 bg-nature-forest"
                    />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6 md:p-8">
            <AnimatePresence mode="wait">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <motion.div
                  key="profile"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Success/Error Message */}
                  {message && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`px-4 py-3 rounded-lg ${
                        message.type === 'success' 
                          ? 'bg-green-50 border-2 border-green-200 text-green-800' 
                          : 'bg-red-50 border-2 border-red-200 text-red-800'
                      }`}
                    >
                      <p className="font-semibold">{message.text}</p>
                    </motion.div>
                  )}

                  <div className="flex justify-between items-center">
                    <h3 className="font-serif text-2xl font-bold text-gray-900">
                      Profile Information
                    </h3>
                    {!isEditing && (
                      <button
                        onClick={() => setIsEditing(true)}
                        className="btn-secondary text-sm"
                      >
                        ✏️ Edit Profile
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                      {/* Display Name */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Full Name
                        </label>
                        <input
                          type="text"
                          value={profileData.displayName}
                          onChange={(e) => setProfileData({ ...profileData, displayName: e.target.value })}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                      </div>

                      {/* Email (Read-only) */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Email Address
                        </label>
                        <input
                          type="email"
                          value={profileData.email}
                          disabled
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                        />
                        <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={profileData.phone}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '')
                            setProfileData({ ...profileData, phone: value })
                          }}
                          maxLength={10}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                          placeholder="10-digit mobile number"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-4">
                        <button
                          type="submit"
                          disabled={saving}
                          className="flex-1 btn-primary disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditing(false)
                            setProfileData({
                              displayName: user.displayName || '',
                              email: user.email || '',
                              phone: user.phone || ''
                            })
                          }}
                          className="flex-1 btn-secondary"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Full Name</p>
                          <p className="font-semibold text-gray-900">{user.displayName || 'Not set'}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Email</p>
                          <p className="font-semibold text-gray-900">{user.email}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Phone</p>
                          <p className="font-semibold text-gray-900">{user.phone || 'Not set'}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-600 mb-1">Member Since</p>
                          <p className="font-semibold text-gray-900">
                            {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            }) : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <motion.div
                  key="orders"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <h3 className="font-serif text-2xl font-bold text-gray-900 mb-6">
                    Order History
                  </h3>

                  {/* Empty State */}
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">📦</div>
                    <h4 className="text-xl font-semibold text-gray-900 mb-2">
                      No Orders Yet
                    </h4>
                    <p className="text-gray-600 mb-6">
                      Start shopping and your orders will appear here
                    </p>
                    <div className="flex gap-3 justify-center">
                      <button
                        onClick={() => router.push('/products')}
                        className="btn-primary"
                      >
                        Browse Products
                      </button>
                      <Link href="/orders" className="btn-secondary">
                        View All Orders
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Addresses Tab */}
              {activeTab === 'addresses' && (
                <motion.div
                  key="addresses"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-serif text-2xl font-bold text-gray-900">
                      Saved Addresses
                    </h3>
                    <button 
                      onClick={handleAddAddress}
                      className="btn-primary text-sm"
                    >
                      ➕ Add New Address
                    </button>
                  </div>

                  {/* Empty State */}
                  {addresses.length === 0 && (
                    <div className="text-center py-12">
                      <div className="text-6xl mb-4">📍</div>
                      <h4 className="text-xl font-semibold text-gray-900 mb-2">
                        No Saved Addresses
                      </h4>
                      <p className="text-gray-600 mb-6">
                        Add an address for faster checkout
                      </p>
                    </div>
                  )}

                  {/* Address List */}
                  {addresses.length > 0 && (
                    <div className="grid md:grid-cols-2 gap-4">
                      {addresses.map((address) => (
                        <div
                          key={address.id}
                          className="p-5 border-2 border-gray-200 rounded-xl hover:border-primary-300 transition-all hover:shadow-md"
                        >
                          <div className="flex justify-between items-start mb-3">
                            <h4 className="font-semibold text-gray-900 text-lg">{address.name}</h4>
                            {address.isDefault && (
                              <span className="text-xs bg-nature-leaf text-white px-3 py-1 rounded-full font-semibold">
                                ✓ Default
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-700 font-medium mb-1">📱 {address.phone}</p>
                          <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                            {address.addressLine1}
                            {address.addressLine2 && `, ${address.addressLine2}`}
                            <br />
                            {address.city}, {address.state} - {address.pincode}
                          </p>
                          <div className="flex gap-3 mt-4 pt-4 border-t border-gray-200">
                            <button 
                              onClick={() => handleEditAddress(address)}
                              className="text-sm text-primary-600 hover:text-primary-700 font-semibold hover:underline"
                            >
                              ✏️ Edit
                            </button>
                            {!address.isDefault && (
                              <button 
                                onClick={() => handleSetDefaultAddress(address.id)}
                                className="text-sm text-blue-600 hover:text-blue-700 font-semibold hover:underline"
                              >
                                ⭐ Set as Default
                              </button>
                            )}
                            <button 
                              onClick={() => handleDeleteAddress(address.id)}
                              className="text-sm text-red-600 hover:text-red-700 font-semibold hover:underline ml-auto"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Address Modal */}
        <AddressModal
          isOpen={isAddressModalOpen}
          onClose={() => {
            setIsAddressModalOpen(false)
            setEditingAddress(undefined)
          }}
          onSave={handleSaveAddress}
          address={editingAddress}
          title={editingAddress ? 'Edit Address' : 'Add New Address'}
        />
      </div>
    </div>
  )
}
