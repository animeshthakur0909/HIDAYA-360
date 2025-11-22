# Quick Start Guide

## ⚡ Fast Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Copy your credentials from Project Settings → API

### Step 3: Configure Environment

Create `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Step 4: Set Up Database

1. In Supabase dashboard, go to SQL Editor
2. Copy contents of `supabase/schema.sql`
3. Paste and run the SQL

### Step 5: Run the App

```bash
npm run dev
```

Visit: [http://localhost:3000](http://localhost:3000)

## 🎯 Test the Application

### Complete User Flow:

1. **Landing Page** (`/`)
   - Fill out the contact form
   - Click "Get Started Free"
   - Wait for auto-redirect

2. **Risk Assessment** (`/assessment`)
   - Answer all 13 questions
   - Use Previous/Next to navigate
   - Click "Complete Assessment"

3. **Products** (`/products`)
   - Review your risk profile
   - Select investment products (click cards)
   - Review total investment
   - Click "Continue to Sign Agreement"

4. **Signature** (`/sign`)
   - Review package summary
   - Read terms and conditions
   - Draw signature in the canvas
   - Check the agreement box
   - Click "Sign and Activate Investment Package"

5. **Dashboard** (`/dashboard`)
   - View your signed package
   - See package status

## 🔧 Troubleshooting

### "Cannot connect to Supabase"
- Check `.env.local` file exists in root directory
- Verify Supabase URL and anon key are correct
- Restart dev server after adding env variables

### "Database error"
- Make sure you ran the `schema.sql` in Supabase
- Check Row Level Security policies are enabled
- Verify tables were created successfully

### "Page not loading"
- Clear browser cache
- Check browser console for errors
- Verify all dependencies installed: `npm install`

### "Authentication not working"
- Check Supabase Auth is enabled in project settings
- Verify email provider is configured in Supabase
- Make sure middleware.ts is in root directory

## 📚 Project Structure Overview

```
Key Files:
├── app/page.tsx              → Landing page
├── app/assessment/page.tsx   → Risk assessment
├── app/products/page.tsx     → Product selection
├── app/sign/page.tsx         → E-signature
├── lib/risk-assessment.ts    → Risk calculation
├── lib/products.ts           → Product data
├── supabase/schema.sql       → Database setup
└── .env.local               → Your credentials (create this)
```

## 🎨 Customization

### Change Colors
Edit `tailwind.config.ts` primary colors:
```typescript
colors: {
  primary: {
    600: '#0284c7', // Change this
    // ... other shades
  }
}
```

### Add/Edit Products
Edit `lib/products.ts`:
```typescript
export const productsByRiskLevel = {
  conservative: [/* add products */],
  // ...
}
```

### Modify Risk Questions
Edit `lib/risk-assessment.ts`:
```typescript
export const riskToleranceQuestions = [
  // Modify or add questions
]
```

## 🚀 Deployment

### Deploy to Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
```

### Other Platforms
- Works on: Netlify, Railway, Render
- Requires: Node.js 18+, environment variables

## ✅ Verification Checklist

- [ ] Dependencies installed (`node_modules` exists)
- [ ] `.env.local` created with Supabase credentials
- [ ] Database schema executed in Supabase
- [ ] Dev server running without errors
- [ ] Can access landing page at localhost:3000
- [ ] Can submit contact form
- [ ] Can complete risk assessment
- [ ] Can select products
- [ ] Can sign agreement

## 📞 Need Help?

Common Issues:
1. **TypeScript errors**: Run `npm install` again
2. **Module not found**: Delete `node_modules` and `.next`, run `npm install`
3. **Port in use**: Use different port: `npm run dev -- -p 3001`

## 🎓 Learn More

- [Next.js Docs](https://nextjs.org/docs)
- [Supabase Docs](https://supabase.com/docs)
- [React Hook Form](https://react-hook-form.com)
- [Tailwind CSS](https://tailwindcss.com)

---

**Ready to go!** The app should now be running at http://localhost:3000 🎉
