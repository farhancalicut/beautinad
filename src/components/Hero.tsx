'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import Image from 'next/image'

export default function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-stone-100">

      <div className="absolute inset-0">
        <Image
          src="/images/hero-bg.png"
          alt="Beautynad Natural Products"
          fill
          className="object-cover object-center"
          priority
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen flex items-center">
        <div className="grid lg:grid-cols-2 gap-12 items-center w-full py-20">

          <div className="hidden lg:block"></div>


          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex justify-center lg:justify-end"
          >

            <div className="bg-nature-forest backdrop-blur-sm rounded-[24px] md:rounded-[32px] p-8 md:p-12 lg:p-16 max-w-lg shadow-2xl w-full">

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="font-bold text-3xl md:text-4xl lg:text-5xl text-white leading-snug mb-8 md:mb-10 tracking-wide"
              >
                NATURE.
                <br />
                INNOVATED.
                <br />
                BEAUTY.
                <br />
                REDEFINED.
              </motion.h1>


              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mb-8 md:mb-16"
              >
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center px-6 md:px-10 py-3 md:py-3.5 text-xs font-normal tracking-widest text-white border border-white/80 rounded-full hover:bg-white hover:text-stone-900 transition-all duration-300 uppercase"
                >
                  EXPLORE THE COLLECTION
                </Link>
              </motion.div>


              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex flex-wrap gap-2 text-[10px] tracking-[0.2em] text-white/90 uppercase font-light"
              >
                <span>CRUELTY-FREE</span>
                <span>•</span>
                <span>SCIENCE-BACKED</span>
                <span>•</span>
                <span>PURE BOTANICALS</span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>


      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.8 }}
        className="absolute bottom-8 left-8 flex gap-3 z-20"
      >
        <button className="w-16 h-0.5 bg-white rounded-full" aria-label="Slide 1"></button>
        <button className="w-2 h-0.5 bg-white/50 rounded-full" aria-label="Slide 2"></button>
        <button className="w-2 h-0.5 bg-white/50 rounded-full" aria-label="Slide 3"></button>
      </motion.div>
    </section>
  )
}
