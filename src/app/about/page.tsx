'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'

export default function AboutPage() {
  const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  }

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const values = [
    {
      icon: '🌿',
      title: 'Natural Ingredients',
      description: 'We use only the finest natural ingredients sourced directly from the lush forests of Wayanad, ensuring purity and authenticity in every product.'
    },
    {
      icon: '♻️',
      title: 'Sustainable Practices',
      description: 'Our commitment to the environment drives us to use eco-friendly packaging and sustainable harvesting methods that protect our beautiful ecosystem.'
    },
    {
      icon: '🤝',
      title: 'Community Support',
      description: 'We work directly with local farmers and artisans, supporting the Wayanad community and preserving traditional knowledge of natural beauty.'
    },
    {
      icon: '✨',
      title: 'Quality Assurance',
      description: 'Every product undergoes rigorous testing to ensure it meets our high standards for effectiveness, safety, and natural purity.'
    }
  ]

  const team = [
    {
      name: 'Priya Menon',
      role: 'Founder & CEO',
      image: '/images/team/priya.jpg',
      bio: 'A Wayanad native passionate about natural beauty and sustainable living.'
    },
    {
      name: 'Raj Kumar',
      role: 'Product Development',
      image: '/images/team/raj.jpg',
      bio: 'Expert in Ayurvedic formulations with 15 years of experience.'
    },
    {
      name: 'Anjali Nair',
      role: 'Community Relations',
      image: '/images/team/anjali.jpg',
      bio: 'Building bridges between local farmers and our sustainable mission.'
    }
  ]

  const timeline = [
    {
      year: '2018',
      title: 'The Beginning',
      description: 'Started in a small workshop in Wayanad with a vision to bring natural beauty to everyone.'
    },
    {
      year: '2020',
      title: 'Going Green',
      description: 'Achieved 100% plastic-free packaging and partnered with 50+ local farmers.'
    },
    {
      year: '2022',
      title: 'National Recognition',
      description: 'Featured in leading wellness magazines and expanded to serve customers across India.'
    },
    {
      year: '2024',
      title: 'Community Impact',
      description: 'Supporting 200+ families in Wayanad and launching our sustainable farming initiative.'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 via-white to-nature-green">
      {/* Hero Section */}
      <section className="pt-28 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-12"
          >
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-nature-forest mb-6">
              Our Story 🌿
            </h1>
            <p className="text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
              Born in the heart of Wayanad, Kerala, Beautynad is more than a brand—
              it's a celebration of nature's beauty and the wisdom of our land.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative h-[400px] md:h-[600px] rounded-3xl overflow-hidden shadow-2xl mb-16"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-nature-forest/70 to-nature-leaf/50 z-10" />
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=1200')] bg-cover bg-center" />
            <div className="absolute inset-0 z-20 flex items-center justify-center text-center p-8">
              <div className="text-white">
                <h2 className="font-serif text-3xl md:text-5xl font-bold mb-4">
                  Where Nature Meets Beauty
                </h2>
                <p className="text-lg md:text-xl max-w-2xl mx-auto">
                  From the misty hills of Wayanad to your doorstep—pure, natural, and sustainable
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-nature-forest mb-6">
              Our Mission
            </h2>
            <p className="text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed">
              To provide authentic, natural beauty products that honor our heritage, 
              support our community, and protect our environment—bringing the essence 
              of Wayanad's natural bounty to beauty enthusiasts across India.
            </p>
          </motion.div>

          {/* Values Grid */}
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {values.map((value, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                className="bg-gradient-to-br from-primary-50 to-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              >
                <div className="text-6xl mb-4">{value.icon}</div>
                <h3 className="font-serif text-xl font-bold text-nature-forest mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-nature-forest mb-6">
              Our Journey
            </h2>
            <p className="text-lg text-gray-700">
              From humble beginnings to making a real impact
            </p>
          </motion.div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-nature-leaf to-nature-forest" />

            <div className="space-y-12">
              {timeline.map((event, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className={`relative flex items-center ${
                    index % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Timeline Dot */}
                  <div className="absolute left-8 md:left-1/2 w-6 h-6 bg-nature-leaf rounded-full border-4 border-white shadow-lg transform -translate-x-1/2 z-10" />

                  {/* Content Card */}
                  <div className={`ml-20 md:ml-0 md:w-5/12 ${index % 2 === 0 ? 'md:mr-auto md:pr-12' : 'md:ml-auto md:pl-12'}`}>
                    <div className="bg-white p-6 rounded-2xl shadow-lg">
                      <span className="inline-block px-4 py-1 bg-nature-leaf text-white rounded-full text-sm font-bold mb-3">
                        {event.year}
                      </span>
                      <h3 className="font-serif text-2xl font-bold text-nature-forest mb-2">
                        {event.title}
                      </h3>
                      <p className="text-gray-600">
                        {event.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-nature-forest mb-6">
              Meet Our Team
            </h2>
            <p className="text-lg text-gray-700">
              Passionate people dedicated to bringing nature's best to you
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <div className="bg-gradient-to-br from-primary-50 to-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
                  <div className="w-32 h-32 mx-auto mb-4 bg-gradient-to-br from-nature-leaf to-nature-forest rounded-full flex items-center justify-center text-white text-5xl">
                    👤
                  </div>
                  <h3 className="font-serif text-xl font-bold text-nature-forest mb-1 text-center">
                    {member.name}
                  </h3>
                  <p className="text-nature-leaf font-semibold text-center mb-3">
                    {member.role}
                  </p>
                  <p className="text-gray-600 text-center text-sm">
                    {member.bio}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-nature-forest to-nature-leaf">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-white mb-6">
              Join Our Natural Beauty Journey
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Experience the power of nature with our authentic products from Wayanad
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products" className="bg-white text-nature-forest px-8 py-4 rounded-full font-bold text-lg hover:bg-primary-50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105">
                Shop Now 🛍️
              </Link>
              <Link href="/contact" className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-all duration-300">
                Get in Touch 💬
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
