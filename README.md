# InAIA Financial - Investment Planning Platform

A modern Next.js application for personalized financial planning and investment solutions, featuring AI-driven risk assessment, product recommendations, and electronic signature capabilities.

## Features

### 📄 Page 1: Landing Page
- Professional financial advisory presentation
- Lead capture form with contact information
- Automatic user registration for assessment
- Responsive design with Tailwind CSS

### 📊 Page 2: Risk Assessment
- Multi-step form with progress tracking
- 13-Item Risk Tolerance Scale (Grable & Lytton)
- Form validation using React Hook Form + Zod
- Scientific risk profile calculation
- Three risk levels: Conservative, Moderate, Aggressive

### 💼 Page 3: Product Recommendations
- Personalized investment product suggestions
- Multi-select product portfolio builder
- Risk-based product filtering
- Real-time investment total calculation
- Product details with expected returns

### ✍️ Page 4: Electronic Signature
- Digital signature canvas
- Investment agreement review
- Terms and conditions acceptance
- Package activation and user linkage
- Success confirmation with redirect

### 🔐 Authentication & Security
- Supabase authentication
- Row-level security (RLS) policies
- Protected routes with middleware
- Secure session management

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **Forms**: React Hook Form + Zod
- **Signature**: React Signature Canvas
- **State Management**: React Hooks + Session Storage

## Project Structure

```
inaia/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing page (Page 1)
│   ├── globals.css             # Global styles
│   ├── assessment/
│   │   └── page.tsx            # Risk assessment (Page 2)
│   ├── products/
│   │   └── page.tsx            # Product suggestions (Page 3)
│   ├── sign/
│   │   └── page.tsx            # Electronic signing (Page 4)
│   └── dashboard/
│       └── page.tsx            # User dashboard
├── components/
│   └── multi-step-form.tsx     # Reusable form components
├── lib/
│   ├── supabase/
│   │   ├── client.ts           # Browser client
│   │   └── server.ts           # Server client
│   ├── risk-assessment.ts      # Risk calculation logic
│   └── products.ts             # Product definitions
├── supabase/
│   └── schema.sql              # Database schema
├── middleware.ts               # Route protection
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Supabase account (free tier available)

### 1. Clone and Install

```bash
# Navigate to project directory
cd /Users/azamkhon/milvus/inaia

# Install dependencies
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key
3. Create `.env.local` file:

```bash
cp .env.local.example .env.local
```

4. Update `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Set Up Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the schema from `supabase/schema.sql`

This creates:
- `user_profiles` - Extended user information
- `risk_assessments` - Assessment results
- `product_packages` - Selected investment products
- `signatures` - Electronic signatures
- `contact_leads` - Landing page submissions
- Row-level security policies
- Indexes for performance

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

### Tables

**user_profiles**
- Links to Supabase auth.users
- Stores contact information

**risk_assessments**
- Stores 13 risk tolerance answers
- Calculates risk score and level
- Links to user

**product_packages**
- Selected investment products
- Package type (conservative/moderate/aggressive)
- Status tracking (pending/signed/active)

**signatures**
- Electronic signature data (base64)
- Links to package and user
- Timestamp and IP tracking

**contact_leads**
- Landing page form submissions
- Marketing lead capture

## User Flow

1. **Landing** → User submits contact information
2. **Auto-registration** → Account created automatically
3. **Assessment** → Complete 13 risk tolerance questions
4. **Recommendations** → View personalized products based on risk level
5. **Selection** → Choose investment products
6. **Agreement** → Review terms and sign electronically
7. **Dashboard** → View active investment packages

## Key Features

### Risk Assessment Algorithm

Based on the 13-Item Risk Tolerance Scale:
- **Score 13-18**: Conservative investor
- **Score 19-32**: Moderate investor
- **Score 33-47**: Aggressive investor

### Product Recommendations

Each risk level has 4 tailored products:
- **Conservative**: Bonds, balanced funds (3-7% returns)
- **Moderate**: Index funds, REITs (7-11% returns)
- **Aggressive**: Growth stocks, emerging markets (12-20% returns)

### Security Features

- Row-level security on all tables
- Protected routes via middleware
- Secure session management
- Electronic signature validation

## Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Set environment variables in Vercel dashboard.

### Deploy Database

Database is already hosted on Supabase cloud.

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Dependencies

### Core
- `next` - React framework
- `react` - UI library
- `typescript` - Type safety

### Supabase
- `@supabase/supabase-js` - Client library
- `@supabase/auth-helpers-nextjs` - Auth integration

### Forms & Validation
- `react-hook-form` - Form management
- `zod` - Schema validation
- `@hookform/resolvers` - Zod resolver

### UI Components
- `react-signature-canvas` - Signature pad
- `tailwindcss` - Styling

## Multi-Step Form Pattern

Using the article reference: [Building Reusable Multi-Step Form React Hook Form + Zod](https://blog.logrocket.com/building-reusable-multi-step-form-react-hook-form-zod/)

Key patterns implemented:
- Progressive form validation
- Step navigation with state preservation
- Zod schema validation per step
- Reusable form components
- Visual progress indicators

## API Routes

All data operations use Supabase client-side SDK:
- No custom API routes needed
- Direct database access with RLS
- Real-time capabilities available

## Future Enhancements

- [ ] Email notifications via Supabase triggers
- [ ] PDF generation for signed agreements
- [ ] Payment integration (Stripe)
- [ ] Portfolio performance tracking
- [ ] Document upload for KYC
- [ ] Mobile app version
- [ ] Admin dashboard
- [ ] Automated rebalancing recommendations

## Support

For issues or questions:
1. Check Supabase logs for database errors
2. Review browser console for client errors
3. Verify environment variables are set correctly

## License

MIT License - Feel free to use for your projects

## Author

Built with ❤️ for InAIA Financial
