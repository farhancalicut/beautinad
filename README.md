# 🌿 Beautynad - Natural Beauty E-commerce Website

A modern, professional e-commerce website for Beautynad - 100% natural and chemical-free beauty products from Wayanad, Kerala.

## 🎨 Design Philosophy

- **Nature-Inspired**: Light green color palette reflecting the lush hills of Wayanad
- **Professional & Modern**: Clean UI with smooth animations
- **User-Focused**: Engaging design that hooks customers
- **Eco-Friendly Aesthetic**: Design showcases the natural essence of products

## 🛠️ Tech Stack

- **Frontend**: Next.js 15 (React 18, TypeScript)
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Backend**: Firebase Functions
- **Database**: Firestore
- **Authentication**: Firebase Authentication
- **Storage**: Firebase Storage
- **Payments**: PhonePe

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Firebase account
- PhonePe Merchant account (UAT for testing)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Fill in your Firebase configuration
   - Add your PhonePe credentials (see PHONEPE_SETUP.md)

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📁 Project Structure

```
Beautynad/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout with Header/Footer
│   │   ├── page.tsx             # Home page
│   │   └── globals.css          # Global styles
│   ├── components/
│   │   ├── Header.tsx           # Navigation header
│   │   ├── Footer.tsx           # Footer component
│   │   ├── Hero.tsx             # Landing hero section
│   │   ├── About.tsx            # About section
│   │   ├── Values.tsx           # Company values
│   │   ├── FeaturedProducts.tsx # Product showcase
│   │   └── CallToAction.tsx     # CTA section
│   └── lib/
│       └── firebase.ts          # Firebase configuration
├── public/                      # Static assets
└── tailwind.config.ts          # Tailwind configuration
```

## 🎨 Color Palette

- **Primary Green**: `#22c55e` (nature-forest)
- **Leaf Green**: `#6B8E23` (nature-leaf)
- **Moss Green**: `#90EE90` (nature-moss)
- **Light Backgrounds**: Various shades of green (50-100)

## 📦 Features (Planned)

- [x] Modern, responsive landing page
- [x] Nature-inspired design system
- [x] Smooth animations
- [x] Product catalog with filtering
- [x] User authentication
- [x] Shopping cart
- [x] PhonePe payment integration
- [x] Order management
- [ ] Admin dashboard
- [ ] Blog section
- [ ] Customer reviews

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🌱 About Beautynad

Beautynad is more than just a beauty brand — it's a journey born from nature, passion, and purpose. Founded by three young friends from the lush green hills of Wayanad, Kerala, Beautynad stands as a symbol of pure, eco-friendly beauty inspired by the rich essence of the Malabar land.

## 📄 License

This project is proprietary and confidential.

## 🤝 Contributing

This is a private project. For questions or support, please contact the development team.

---

Made with 💚 in Wayanad, Kerala
