'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '@/context/CartContext'
import { useAuth } from '@/context/AuthContext'

export default function Header() {
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { getCartCount } = useCart()
  const { user, signOut, loading } = useAuth()
  const cartCount = getCartCount()

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ]

  const handleSignOut = async () => {
    try {
      await signOut()
      setUserMenuOpen(false)
      router.push('/')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  return (
    <header className="fixed top-6 left-1/2 -translate-x-1/2 w-[96%] max-w-7xl z-50">

      <div className="
  relative
  bg-white/100
  backdrop-blur-[1px] 
  backdrop-saturate-[180%]
  rounded-[24px]
  shadow-xl
  border border-white/50
  px-8 py-4
  after:absolute after:inset-0 after:rounded-[24px] after:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)] after:pointer-events-none

  text-white
"
      >
        <nav className="flex justify-between items-center relative z-10">
          <Link href="/" className="flex items-center gap-2 group">
            <svg className="w-8 h-8 text-nature-forest" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 4C16 4 12 8 12 12C12 14.2091 13.7909 16 16 16C18.2091 16 20 14.2091 20 12C20 8 16 4 16 4Z" fill="currentColor" opacity="0.3" />
              <path d="M16 16V28M16 16C18.2091 16 20 14.2091 20 12C20 8 16 4 16 4C16 4 12 8 12 12C12 14.2091 13.7909 16 16 16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10 22C10 22 8 20 8 18M22 22C22 22 24 20 24 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span className="font-display text-2xl font-bold bg-gradient-to-r from-nature-forest via-primary-500 to-nature-leaf bg-clip-text text-transparent">
              Beautynad
            </span>
          </Link>

          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="px-4 py-2 text-body-sm font-medium text-gray-800/90 hover:text-nature-forest transition-all duration-300 rounded-full hover:bg-white/40"
              >
                {item.name}
              </Link>
            ))}

            <Link href="/cart" className="relative group ml-2">
              <div className="relative p-2.5 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-xl transition-all duration-300 border border-white/40 shadow-[0_4px_12px_rgba(0,0,0,0.08)] before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-b before:from-white/30 before:to-transparent before:pointer-events-none">
                <svg className="w-[18px] h-[18px] text-gray-800/80 group-hover:text-nature-forest transition-colors relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gradient-to-br from-red-500 to-pink-600 text-white text-[9px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center font-bold shadow-[0_2px_8px_rgba(239,68,68,0.4)]">
                    {cartCount}
                  </span>
                )}
              </div>
            </Link>

            {loading ? (
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 animate-pulse ml-2"></div>
            ) : user ? (
              <div className="relative ml-2">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="relative flex items-center gap-2 px-3 py-2 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-xl transition-all duration-300 border border-white/40 shadow-[0_4px_12px_rgba(0,0,0,0.08)] before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-b before:from-white/30 before:to-transparent before:pointer-events-none"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || ''}
                      className="w-7 h-7 rounded-full ring-2 ring-white/50 relative z-10"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center font-bold text-xs shadow-[0_2px_8px_rgba(16,185,129,0.3)] relative z-10">
                      {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <svg className="w-3.5 h-3.5 text-gray-700/80 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute right-0 mt-3 w-64 relative bg-white/60 backdrop-blur-3xl backdrop-saturate-150 rounded-[20px] shadow-[0_8px_32px_0_rgba(0,0,0,0.15),0_2px_12px_0_rgba(0,0,0,0.1)] border border-white/30 py-3 z-50 overflow-hidden before:absolute before:inset-0 before:rounded-[20px] before:bg-gradient-to-b before:from-white/30 before:to-white/5 before:pointer-events-none after:absolute after:inset-0 after:rounded-[20px] after:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.5)] after:pointer-events-none"
                    >
                      <div className="px-4 py-3 border-b border-gray-200/30 relative z-10">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.displayName}</p>
                        <p className="text-xs text-gray-600/80 truncate mt-0.5">{user.email}</p>
                      </div>
                      <div className="p-2 relative z-10">
                        <Link
                          href="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium text-gray-800 hover:bg-white/40 transition-all rounded-[14px]"
                        >
                          <span className="text-base">👤</span>
                          <span>My Profile</span>
                        </Link>
                        <Link
                          href="/orders"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium text-gray-800 hover:bg-white/40 transition-all rounded-[14px]"
                        >
                          <span className="text-base">📦</span>
                          <span>My Orders</span>
                        </Link>
                        <Link
                          href="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-2.5 text-[13px] font-medium text-gray-800 hover:bg-white/40 transition-all rounded-[14px]"
                        >
                          <span className="text-base">⚙️</span>
                          <span>Admin</span>
                        </Link>
                      </div>
                      <div className="border-t border-gray-200/30 p-2 relative z-10">
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-3 w-full px-3 py-2.5 text-[13px] font-medium text-red-600 hover:bg-red-50/40 transition-all rounded-[14px]"
                        >
                          <span className="text-base">🚪</span>
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link href="/login" className="ml-2 px-6 py-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-white text-[13px] font-semibold rounded-full hover:shadow-lg hover:scale-[1.02] transition-all duration-300 shadow-md">
                Sign In
              </Link>
            )}
          </div>

          <button
            className="md:hidden relative p-2.5 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-xl transition-all duration-300 border border-white/40 shadow-[0_4px_12px_rgba(0,0,0,0.08)] before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-b before:from-white/30 before:to-transparent before:pointer-events-none"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <svg className="w-5 h-5 text-gray-800/80 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </nav>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden"
            >
              <div className="pt-4 pb-2 space-y-1 relative bg-white/20 backdrop-blur-xl rounded-[16px] mt-4 px-3 border border-white/30 shadow-[0_4px_16px_rgba(0,0,0,0.1)] before:absolute before:inset-0 before:rounded-[16px] before:bg-gradient-to-b before:from-white/25 before:to-white/5 before:pointer-events-none"
              >
                <div className="relative z-10">
                  {navItems.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="block py-2.5 px-4 text-sm font-medium text-gray-700 hover:text-nature-forest rounded-2xl hover:bg-white/60 transition-all"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  ))}

                  {user ? (
                    <div className="mt-3 pt-3 border-t border-gray-200/50 space-y-1">
                      <div className="flex items-center gap-3 p-3 bg-white/40 rounded-2xl mb-2">
                        {user.photoURL ? (
                          <img src={user.photoURL} alt={user.displayName || ''} className="w-9 h-9 rounded-full" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-r from-primary-500 to-nature-leaf text-white flex items-center justify-center font-bold text-sm">
                            {user.displayName?.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 truncate">{user.displayName}</p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                      </div>
                      <Link
                        href="/profile"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2 py-2.5 px-4 text-sm font-medium text-gray-700 hover:text-nature-forest rounded-2xl hover:bg-white/60 transition-all"
                      >
                        <span>👤</span>
                        <span>My Profile</span>
                      </Link>
                      <Link
                        href="/orders"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2 py-2.5 px-4 text-sm font-medium text-gray-700 hover:text-nature-forest rounded-2xl hover:bg-white/60 transition-all"
                      >
                        <span>📦</span>
                        <span>My Orders</span>
                      </Link>
                      <button
                        onClick={() => {
                          handleSignOut()
                          setMobileMenuOpen(false)
                        }}
                        className="flex items-center gap-2 w-full py-2.5 px-4 text-sm font-medium text-red-600 hover:text-red-700 rounded-2xl hover:bg-red-50/60 transition-all"
                      >
                        <span>🚪</span>
                        <span>Sign Out</span>
                      </button>
                    </div>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block mt-3 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold rounded-full text-center hover:from-emerald-600 hover:to-teal-600 transition-all"
                    >
                      Sign In
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
