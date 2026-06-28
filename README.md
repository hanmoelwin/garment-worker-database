# GarmentPro - Worker Experience Database

A modern, premium web application for managing garment factory worker experience records, built with a **Glassmorphism (Frosted Glass)** design theme.

## Tech Stack

- **React 19** + **Vite 8** + **TypeScript 6**
- **Tailwind CSS v4** (with `@tailwindcss/vite`)
- **shadcn/ui** (Radix primitives) - customized with glass styles
- **Supabase** (Auth, Database, Storage)
- **React Router DOM v7**
- **React Hook Form**
- **Lucide React** icons
- **Recharts** (for analytics)

## Design Features

- **Glassmorphism Theme**: Frosted glass cards with `backdrop-blur`, soft borders, and subtle shadows
- **Gradient Background**: Soft `pink-100 → purple-100 → blue-100`
- **Gradient Buttons**: `purple-500 → pink-500` with hover effects
- **Smooth Animations**: Fade-in, slide-up, floating effects on glass cards
- **Responsive**: Mobile, tablet, and desktop layouts
- **Interactive**: Hover scale effects on all glass cards

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | Glass card centered on screen with email/password and gradient button |
| Dashboard | `/dashboard` | Glass stats cards, recent records table, floating "Add New" button |
| Add Record | `/add-record` | Glass card form with all worker record fields |
| Search | `/search` | Glass search bar with filters, results as glass card grid |

## Prerequisites

- Node.js 18+
- npm 9+
- A Supabase project (free tier works)

## Setup

### 1. Clone and Install

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your Supabase credentials:

```bash
cp .env.example .env
```

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Supabase Setup

Create the following in your Supabase dashboard:

#### Database Table: `worker_records`

```sql
CREATE TABLE worker_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  planning TEXT NOT NULL,
  style_number TEXT NOT NULL,
  so_number TEXT NOT NULL,
  line_number TEXT NOT NULL,
  worker_id TEXT NOT NULL,
  worker_name TEXT NOT NULL,
  point INTEGER NOT NULL,
  machine TEXT NOT NULL,
  machine_setup TEXT NOT NULL,
  image_url TEXT,
  user_id UUID REFERENCES auth.users(id) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE worker_records ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view all records"
  ON worker_records FOR SELECT
  USING (true);

CREATE POLICY "Users can insert their own records"
  ON worker_records FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own records"
  ON worker_records FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own records"
  ON worker_records FOR DELETE
  USING (auth.uid() = user_id);
```

#### Storage Bucket: `record-images`

1. Go to **Storage** → **New Bucket**
2. Name: `record-images`
3. Public bucket: **checked**
4. Add policy for authenticated users to upload/read

#### Enable Authentication

1. Go to **Authentication** → **Providers**
2. Enable **Email** auth (disable "Confirm email" for testing)

### 4. Run Development Server

```bash
npm run dev
```

### 5. Build for Production

```bash
npm run build
```

## Deployment

### GitHub Pages

1. Update `vite.config.ts` to add your base path:

```ts
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
})
```

2. Install the GitHub Pages deploy package:

```bash
npm install --save-dev gh-pages
```

3. Add to `package.json` scripts:

```json
"predeploy": "npm run build",
"deploy": "gh-pages -d dist"
```

4. Deploy:

```bash
npm run deploy
```

### Alternative: Vercel / Netlify

Connect your Git repository and set the build command to `npm run build` and output directory to `dist`. Add the environment variables in the dashboard.

## Project Structure

```
src/
├── components/
│   ├── ui/
│   │   ├── glass-card.tsx       # Reusable glass card component
│   │   ├── glass-button.tsx     # Gradient/glass button component
│   │   ├── glass-input.tsx      # Glass-styled input
│   │   └── glass-select.tsx     # Glass-styled select dropdown
│   ├── app-layout.tsx           # Layout wrapper with navbar
│   └── navbar.tsx               # Glass navbar with search and profile
├── pages/
│   ├── login.tsx                # Login page
│   ├── dashboard.tsx            # Main dashboard page
│   ├── add-record.tsx           # Add record form
│   └── search.tsx               # Search page with filters
├── hooks/
│   └── useAuth.ts               # Authentication hook
├── lib/
│   ├── cn.ts                    # Class name utility (clsx + tailwind-merge)
│   ├── supabase.ts              # Supabase client
│   └── records.ts               # CRUD operations for records
├── types/
│   └── index.ts                 # TypeScript type definitions
├── App.tsx                      # Router setup
├── main.tsx                     # Entry point
└── index.css                    # Tailwind imports + custom animations
```
