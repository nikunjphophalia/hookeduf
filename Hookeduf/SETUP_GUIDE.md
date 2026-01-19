# Quick Setup Guide

## ✅ What's Already Done

- ✅ Expo project initialized with TypeScript
- ✅ All dependencies installed
- ✅ App structure and all screens created
- ✅ Components, hooks, and utilities implemented
- ✅ Navigation configured
- ✅ Testing setup complete
- ✅ Documentation created

## 📋 What You Need to Do

### 1. Supabase Setup (Manual Steps Required)

#### Step 1: Create Supabase Project
1. Go to https://supabase.com and sign up/login
2. Click "New Project"
3. Fill in:
   - **Name:** `hookeduf-db`
   - **Database Password:** (choose a strong password - save it!)
   - **Region:** Choose closest to you
4. Click "Create new project"
5. Wait 2-3 minutes for initialization

#### Step 2: Get Your Credentials
1. In Supabase Dashboard → Settings → API
2. Copy these two values:
   - **Project URL** (starts with `https://`)
   - **anon public** key (long string starting with `eyJ...`)

#### Step 3: Run Database Schema
1. In Supabase Dashboard → SQL Editor
2. Click "New query"
3. Open `supabase/schema.sql` from this project
4. Copy ALL the SQL code
5. Paste into SQL Editor
6. Click "Run" (or press Ctrl+Enter)
7. **Expected:** Green success message "Success. No rows returned"

#### Step 4: Setup Storage Bucket
1. In Supabase Dashboard → Storage
2. Click "Create a new bucket"
3. Fill in:
   - **Name:** `profile-photos`
   - **Public bucket:** Toggle ON
   - **File size limit:** `5242880` (5MB)
4. Click "Create bucket"
5. Go to "Policies" tab
6. Click "New Policy" → "For full customization"
7. Policy name: `Allow authenticated uploads`
8. Allowed operation: `INSERT`
9. Target roles: `authenticated`
10. Policy definition (paste this):
```sql
(bucket_id = 'profile-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)
```
11. Click "Review" → "Save policy"

#### Step 5: Create Environment File
1. In the `Hookeduf` folder, create a file named `.env`
2. Add these lines (replace with YOUR actual values from Step 2):
```
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```
3. **Important:** Replace `your-project-id` and `your_anon_key_here` with your actual values

### 2. Google OAuth Setup (Optional but Recommended)

#### Step 1: Google Cloud Console
1. Go to https://console.cloud.google.com
2. Create new project: "Hookeduf OAuth"
3. Go to APIs & Services → Library
4. Search "Google+ API" → Enable
5. Go to APIs & Services → Credentials
6. Click "Create Credentials" → "OAuth client ID"
7. Configure OAuth consent screen (if prompted):
   - User Type: External
   - App name: Hookeduf
   - Your email for support/contact
   - Save and Continue
8. Create OAuth client:
   - Application type: Web application
   - Name: Hookeduf Web
   - Authorized redirect URIs:
     - `https://your-project-id.supabase.co/auth/v1/callback` (replace with your Supabase URL)
     - `hookeduf://oauth`
   - Click "Create"
   - **COPY** Client ID and Client Secret

#### Step 2: Add to Supabase
1. In Supabase Dashboard → Authentication → Providers
2. Find "Google" and click to expand
3. Toggle "Enable Google provider" ON
4. Paste your Google Client ID
5. Paste your Google Client Secret
6. Click "Save"

### 3. Initialize Git (Optional)

If Git is installed on your system:

```bash
cd Hookeduf
git init
git add .
git commit -m "init: Expo TypeScript scaffold with complete Hookeduf app"
```

To create GitHub repo:
```bash
gh repo create hookeduf --public --source=. --push
```

Or manually:
1. Go to github.com → New repository
2. Name: `hookeduf`
3. Don't initialize with README
4. Follow GitHub's instructions to push

### 4. Run the App

```bash
cd Hookeduf
npm start
```

Then:
- Press `w` for web browser
- Press `i` for iOS simulator (requires Xcode, macOS only)
- Press `a` for Android emulator (requires Android Studio)

## 🧪 Testing

### Quick Test
1. Sign up with email
2. Complete profile
3. Upload photos
4. Start swiping!

See `TESTING.md` for comprehensive test checklist.

### Run Automated Tests
```bash
npm test
```

## 📚 Documentation

- `README.md` - Full documentation
- `TESTING.md` - Manual testing guide
- `SETUP_GUIDE.md` - This file

## 🐛 Troubleshooting

### App won't start
- Check `.env` file exists with correct values
- Restart dev server: `npm start`

### "Missing Supabase environment variables"
- Verify `.env` file in `Hookeduf` folder
- Check variable names start with `EXPO_PUBLIC_`
- Restart dev server

### Photos not uploading
- Check Storage bucket exists and is public
- Verify Storage policy allows authenticated uploads

### Database errors
- Verify SQL schema was run successfully
- Check RLS policies in Supabase Dashboard

## 🎉 Next Steps

After setup:
1. Test authentication (sign up/in)
2. Create test profiles
3. Test swiping and matching
4. Test real-time chat
5. Deploy when ready!

See `README.md` for deployment instructions.






