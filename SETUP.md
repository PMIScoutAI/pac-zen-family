# 🛠️ PAC-Zen Family - Complete Setup Guide

This guide will walk you through setting up **PAC-Zen Family** on your local machine and deploying it to production.

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Supabase Configuration](#supabase-configuration)
4. [Environment Variables](#environment-variables)
5. [Database Setup](#database-setup)
6. [Running the Application](#running-the-application)
7. [Deployment to Vercel](#deployment-to-vercel)
8. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites

Before you begin, ensure you have the following installed:

| Tool | Version | Download |
|------|---------|----------|
| **Node.js** | 18.0+ | [nodejs.org](https://nodejs.org/) |
| **npm** | 9.0+ | Included with Node.js |
| **Git** | Latest | [git-scm.com](https://git-scm.com/) |

You'll also need accounts for:
- **Supabase** (free tier) - [supabase.com](https://supabase.com)
- **Vercel** (optional, for deployment) - [vercel.com](https://vercel.com)

---

## 🚀 Local Development Setup

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone https://github.com/PMIScoutAI/pac-zen-family.git

# Navigate to the project directory
cd pac-zen-family

# (Optional) If you're contributing, create a fork first and clone your fork
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages defined in `package.json`.

### Step 3: Verify Installation

```bash
# Check Node version
node --version  # Should be 18.0 or higher

# Check npm version
npm --version   # Should be 9.0 or higher

# List installed packages
npm list --depth=0
```

---

## 🗄️ Supabase Configuration

### Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click **"New Project"**
3. Fill in the details:
   - **Name**: `pac-zen-family` (or your preferred name)
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Select closest to your users
   - **Pricing Plan**: Free tier is sufficient for development

4. Wait 2-3 minutes for project initialization

### Step 2: Get Your API Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://xyzcompany.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

⚠️ **Important**: Never commit these credentials to Git!

### Step 3: Enable Authentication

1. Go to **Authentication** → **Providers**
2. Ensure **Email** provider is enabled
3. Configure email templates (optional):
   - Go to **Authentication** → **Email Templates**
   - Customize confirmation and reset password emails

---

## 🔐 Environment Variables

### Step 1: Create `.env` File

```bash
# Copy the example file
cp .env.example .env
```

### Step 2: Configure `.env`

Open `.env` in your editor and fill in the values:

```env
# Supabase Configuration (REQUIRED)
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Contact Information (OPTIONAL)
VITE_CONTACT_EMAIL=support@your-domain.com
VITE_CONTACT_ADDRESS=Your Company, Via Example 123, 00100 Rome, Italy

# Demo Video URL (OPTIONAL)
VITE_VIDEO_DEMO_URL=https://www.youtube.com/watch?v=your-video-id

# Feature Flags (OPTIONAL)
VITE_ENABLE_CHATBOT=true
VITE_ENABLE_PDF_EXPORT=true
VITE_ENABLE_ACHIEVEMENTS=true
```

### Step 3: Verify Configuration

```bash
# Test that environment variables are loaded
npm run dev
# Check the terminal for any missing variable warnings
```

---

## 🗃️ Database Setup

### Step 1: Create Database Tables

You have two options:

#### Option A: Manual SQL Execution

1. Go to your Supabase dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the SQL from `docs/DATABASE.md` (if it exists)
4. Or use this basic schema:

```sql
-- Users table (extended from Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Investments table
CREATE TABLE public.investments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  initial_amount DECIMAL(10,2) NOT NULL,
  monthly_contribution DECIMAL(10,2) NOT NULL,
  expected_return DECIMAL(5,2) NOT NULL,
  duration_years INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Simulations table
CREATE TABLE public.simulations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  investment_id UUID REFERENCES public.investments(id) ON DELETE CASCADE,
  scenario_type TEXT NOT NULL,
  final_value DECIMAL(12,2),
  data JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Achievements table
CREATE TABLE public.achievements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_type TEXT NOT NULL,
  unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  metadata JSONB
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.investments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can view their own investments"
  ON public.investments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own investments"
  ON public.investments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own investments"
  ON public.investments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own investments"
  ON public.investments FOR DELETE
  USING (auth.uid() = user_id);

-- Similar policies for simulations and achievements
CREATE POLICY "Users can view their own simulations"
  ON public.simulations FOR ALL
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own achievements"
  ON public.achievements FOR ALL
  USING (auth.uid() = user_id);
```

5. Click **Run** to execute the SQL

#### Option B: Using Supabase CLI (Advanced)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your-project-id

# Apply migrations (if you have migration files)
supabase db push
```

### Step 2: Verify Database Setup

1. Go to **Table Editor** in Supabase
2. Confirm these tables exist:
   - `profiles`
   - `investments`
   - `simulations`
   - `achievements`

---

## 🏃 Running the Application

### Development Mode

```bash
# Start the development server
npm run dev
```

The application will be available at: **http://localhost:5173**

### Production Build

```bash
# Create an optimized production build
npm run build

# Preview the production build locally
npm run preview
```

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

---

## 🚀 Deployment to Vercel

### Step 1: Prepare for Deployment

1. Ensure your `.env` is properly configured
2. Test the production build locally:
   ```bash
   npm run build
   npm run preview
   ```

### Step 2: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login to Vercel
vercel login

# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

### Step 3: Deploy via GitHub (Recommended)

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Click **Import Git Repository**
   - Select your `pac-zen-family` repository
   - Configure project:
     - **Framework Preset**: Vite
     - **Build Command**: `npm run build`
     - **Output Directory**: `dist`

3. **Add Environment Variables**
   - In Vercel dashboard, go to **Settings** → **Environment Variables**
   - Add all variables from your `.env` file:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_CONTACT_EMAIL`
     - `VITE_CONTACT_ADDRESS`
     - `VITE_VIDEO_DEMO_URL`

4. **Deploy**
   - Click **Deploy**
   - Wait 2-3 minutes for build completion
   - Your app will be live at `https://your-project.vercel.app`

### Step 4: Configure Supabase for Production

1. In Supabase dashboard, go to **Authentication** → **URL Configuration**
2. Add your Vercel domain to **Site URL**:
   ```
   https://your-project.vercel.app
   ```
3. Add redirect URLs:
   ```
   https://your-project.vercel.app/auth/callback
   https://your-project.vercel.app/**
   ```

---

## 🐛 Troubleshooting

### Issue: `Module not found` errors

**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: Supabase connection fails

**Symptoms:**
- Login doesn't work
- "Invalid API key" errors

**Solution:**
1. Verify `.env` has correct `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
2. Check if you're using the **anon/public** key (not service_role)
3. Ensure RLS policies are enabled

### Issue: Port 5173 already in use

**Solution:**
```bash
# Find and kill the process using port 5173
lsof -ti:5173 | xargs kill -9

# Or use a different port
npm run dev -- --port 3000
```

### Issue: Build fails on Vercel

**Symptoms:**
- `Type error: ...`
- `Failed to compile`

**Solution:**
1. Run `npm run build` locally first
2. Fix any TypeScript errors
3. Commit and push changes
4. Redeploy on Vercel

### Issue: Database queries return empty

**Solution:**
1. Check if tables exist in Supabase Table Editor
2. Verify RLS policies allow access
3. Test queries in Supabase SQL Editor:
   ```sql
   SELECT * FROM public.investments;
   ```

---

## 📚 Additional Resources

- **Supabase Documentation**: [supabase.com/docs](https://supabase.com/docs)
- **Vite Documentation**: [vitejs.dev](https://vitejs.dev/)
- **Vercel Documentation**: [vercel.com/docs](https://vercel.com/docs)
- **React Documentation**: [react.dev](https://react.dev/)

---

## 🆘 Need Help?

If you're stuck:
1. Check [GitHub Issues](https://github.com/PMIScoutAI/pac-zen-family/issues)
2. Ask in [GitHub Discussions](https://github.com/PMIScoutAI/pac-zen-family/discussions)
3. Review [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines

---

<div align="center">
  <p>✨ You're all set! Happy coding! ✨</p>
  <p><a href="README.md">← Back to README</a></p>
</div>
