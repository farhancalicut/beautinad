/**
 * Sample Product Data Seeder for Beautynad
 * 
 * This script helps you populate your Firestore database with initial product data.
 * 
 * To use:
 * 1. Make sure your Firebase config is set in .env.local
 * 2. Uncomment the seedProducts() call at the bottom
 * 3. Run: npx tsx src/scripts/seedProducts.ts
 * 4. After seeding, comment it back to prevent duplicate data
 */

import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

const sampleProducts = [
  {
    name: 'Natural Face Serum',
    description: 'Organic botanical blend for radiant, glowing skin. Formulated with natural extracts from Wayanad\'s finest herbs. Reduces fine lines, hydrates deeply, and brings out your natural beauty.',
    price: 899,
    originalPrice: 1199,
    category: 'skincare',
    images: [
      '/images/products/face-serum-1.jpg', // You'll add real images later
    ],
    ingredients: [
      'Aloe Vera Extract',
      'Rosehip Oil',
      'Vitamin E',
      'Hyaluronic Acid',
      'Green Tea Extract',
    ],
    inStock: true,
    stockQuantity: 50,
    featured: true,
    rating: 4.8,
    reviewCount: 45,
    tags: ['organic', 'vegan', 'anti-aging', 'hydrating'],
    benefits: [
      'Reduces fine lines and wrinkles',
      'Deep hydration',
      'Brightens complexion',
      'Evens skin tone',
    ],
  },
  {
    name: 'Herbal Hair Oil',
    description: 'Traditional Kerala formula for strong, lustrous hair. Made with coconut oil base and infused with 21 herbs from Wayanad. Promotes hair growth, reduces hair fall, and adds natural shine.',
    price: 599,
    originalPrice: 799,
    category: 'haircare',
    images: [
      '/images/products/hair-oil-1.jpg',
    ],
    ingredients: [
      'Coconut Oil',
      'Hibiscus',
      'Curry Leaves',
      'Amla',
      'Bhringraj',
      'Neem',
    ],
    inStock: true,
    stockQuantity: 75,
    featured: true,
    rating: 4.9,
    reviewCount: 128,
    tags: ['organic', 'traditional', 'hair-growth', 'Kerala'],
    benefits: [
      'Promotes hair growth',
      'Reduces hair fall',
      'Adds natural shine',
      'Strengthens hair roots',
    ],
  },
  {
    name: 'Clay Face Mask',
    description: 'Detoxifying natural clay from Wayanad hills. Deep cleanses pores, removes impurities, and leaves skin refreshed. Perfect for all skin types, especially oily and combination skin.',
    price: 749,
    originalPrice: 999,
    category: 'skincare',
    images: [
      '/images/products/face-mask-1.jpg',
    ],
    ingredients: [
      'Bentonite Clay',
      'Kaolin Clay',
      'Turmeric',
      'Sandalwood Powder',
      'Rose Water',
    ],
    inStock: true,
    stockQuantity: 40,
    featured: true,
    rating: 4.7,
    reviewCount: 67,
    tags: ['detox', 'natural', 'deep-cleansing', 'clay'],
    benefits: [
      'Deep cleanses pores',
      'Removes excess oil',
      'Brightens skin',
      'Reduces acne',
    ],
  },
  {
    name: 'Natural Body Butter',
    description: 'Rich, creamy body butter made with shea and cocoa butter. Intensely moisturizes and nourishes dry skin. Infused with natural vanilla and coconut fragrance.',
    price: 999,
    originalPrice: 1299,
    category: 'bodycare',
    images: [
      '/images/products/body-butter-1.jpg',
    ],
    ingredients: [
      'Shea Butter',
      'Cocoa Butter',
      'Coconut Oil',
      'Vitamin E',
      'Natural Vanilla',
    ],
    inStock: true,
    stockQuantity: 35,
    featured: false,
    rating: 4.6,
    reviewCount: 52,
    tags: ['moisturizing', 'natural', 'dry-skin', 'body-care'],
    benefits: [
      'Deep moisturization',
      'Softens skin',
      'Long-lasting hydration',
      'Natural fragrance',
    ],
  },
  {
    name: 'Herbal Face Wash',
    description: 'Gentle daily cleanser with neem and tulsi. Removes dirt and makeup while maintaining skin\'s natural moisture. Perfect for daily use, suitable for all skin types.',
    price: 399,
    originalPrice: 549,
    category: 'skincare',
    images: [
      '/images/products/face-wash-1.jpg',
    ],
    ingredients: [
      'Neem Extract',
      'Tulsi (Holy Basil)',
      'Aloe Vera',
      'Tea Tree Oil',
      'Cucumber Extract',
    ],
    inStock: true,
    stockQuantity: 100,
    featured: false,
    rating: 4.5,
    reviewCount: 89,
    tags: ['gentle', 'daily-use', 'natural', 'cleansing'],
    benefits: [
      'Gentle cleansing',
      'Removes impurities',
      'Maintains pH balance',
      'Refreshes skin',
    ],
  },
  {
    name: 'Hair Growth Shampoo',
    description: 'Natural shampoo enriched with biotin and keratin. Cleanses gently while promoting hair growth. Free from sulfates and parabens.',
    price: 699,
    originalPrice: 899,
    category: 'haircare',
    images: [
      '/images/products/shampoo-1.jpg',
    ],
    ingredients: [
      'Biotin',
      'Keratin',
      'Argan Oil',
      'Aloe Vera',
      'Rosemary Extract',
    ],
    inStock: true,
    stockQuantity: 60,
    featured: false,
    rating: 4.4,
    reviewCount: 73,
    tags: ['sulfate-free', 'hair-growth', 'natural', 'gentle'],
    benefits: [
      'Promotes hair growth',
      'Gentle cleansing',
      'Adds volume',
      'Strengthens hair',
    ],
  },
];

async function seedProducts() {
  try {
    console.log('🌱 Starting to seed products...');
    
    const productsRef = collection(db, 'products');
    
    for (const product of sampleProducts) {
      const docRef = await addDoc(productsRef, {
        ...product,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      
      console.log(`✅ Added product: ${product.name} (ID: ${docRef.id})`);
    }
    
    console.log('🎉 Successfully seeded all products!');
  } catch (error) {
    console.error('❌ Error seeding products:', error);
  }
}

// Uncomment the line below to run the seeder
// seedProducts();

export { seedProducts, sampleProducts };
