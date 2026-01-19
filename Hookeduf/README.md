# Hookeduf - A Hinge-like Dating App

A modern dating app built with React Native, Expo, TypeScript, and Supabase.

## Features

- 🔐 **Authentication**: Email/password and Google OAuth
- 👤 **Profile Management**: Create and edit profiles with photos
- 🔍 **Discovery**: Swipe-based discovery feed
- ❤️ **Matching**: Automatic match detection when two users like each other
- 💬 **Real-time Chat**: Chat with matches using Supabase Realtime
- ⚙️ **Settings**: Profile editing, logout, and safety features

## Tech Stack

- **Frontend**: React Native with Expo (TypeScript)
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Navigation**: React Navigation
- **Testing**: Jest + React Native Testing Library

## Prerequisites

- Node.js (v18+)
- npm or yarn
- Expo CLI (installed globally or via npx)
- Supabase account (free tier works)

## Setup Instructions

### 1. Clone and Install

```bash
# Navigate to project directory
cd Hookeduf

# Install dependencies
npm install
```

### 2. Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create an account
2. Create a new project named `hookeduf-db`
3. Wait for project to initialize (2-3 minutes)
4. Get your credentials:
   - Go to Settings → API
   - Copy **Project URL** and **anon public** key

### 3. Database Setup

1. In Supabase Dashboard, go to SQL Editor
2. Create a new query
3. Copy and paste the contents of `supabase/schema.sql`
4. Run the query (should see "Success. No rows returned")

### 4. Storage Setup

1. In Supabase Dashboard, go to Storage
2. Create a new bucket named `profile-photos`
3. Make it **public**
4. Set file size limit to `5242880` (5MB)
5. Create a policy for authenticated uploads:
   - Go to Policies tab
   - New Policy → For full customization
   - Policy definition:
   ```sql
   (bucket_id = 'profile-photos'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)
   ```
   - Allowed operation: `INSERT`
   - Target roles: `authenticated`

### 5. Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url_here
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

Replace with your actual Supabase credentials.

### 6. Google OAuth (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add redirect URIs:
   - `https://your-project.supabase.co/auth/v1/callback`
   - `hookeduf://oauth`
6. Copy Client ID and Client Secret
7. In Supabase Dashboard → Authentication → Providers → Google
8. Enable Google provider and paste credentials

## Running the App

### Start Development Server

```bash
npm start
```

### Run on Web

```bash
npm start
# Press 'w' for web
# Or use: npm run web
```

### Run on iOS Simulator

```bash
npm start
# Press 'i' for iOS
# Or use: npm run ios
```

**Note:** Requires Xcode (macOS only)

### Run on Android Emulator

```bash
npm start
# Press 'a' for Android
# Or use: npm run android
```

**Note:** Requires Android Studio

## Testing

### Run Automated Tests

```bash
npm test
```

### Manual Testing

See [TESTING.md](./TESTING.md) for detailed manual test checklist.

## Project Structure

```
Hookeduf/
├── App.tsx                 # Main app component with navigation
├── app.json               # Expo configuration
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript configuration
├── jest.config.js         # Jest test configuration
├── supabase/
│   └── schema.sql         # Database schema
├── src/
│   ├── lib/
│   │   ├── supabase.ts    # Supabase client
│   │   └── auth.ts        # Authentication functions
│   ├── screens/
│   │   ├── Auth.tsx       # Login/signup screen
│   │   ├── ProfileSetup.tsx
│   │   ├── Discover.tsx
│   │   ├── Matches.tsx
│   │   ├── Chat.tsx
│   │   ├── Settings.tsx
│   │   └── __tests__/     # Screen tests
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Avatar.tsx
│   │   ├── Card.tsx       # Swipeable profile card
│   │   └── ChatMessage.tsx
│   ├── hooks/
│   │   ├── useAuth.ts     # Auth state hook
│   │   └── useProfiles.ts # Profiles data hook
│   └── utils/
│       └── queries.ts     # Database query functions
└── assets/                # Images and icons
```

## Key Features Implementation

### Authentication Flow

1. User signs up/in via Auth screen
2. Profile auto-created in Supabase via trigger
3. User redirected to ProfileSetup if profile incomplete
4. After profile completion → Discover screen

### Matching Algorithm

1. User A swipes right on User B → record in `swipes` table
2. System checks if User B has swiped right on User A
3. If reciprocal like exists → create match
4. Both users notified

### Real-time Chat

- Uses Supabase Realtime subscriptions
- Subscribes to `messages` table changes
- Filters by `match_id`
- Auto-updates when new messages arrive

## Troubleshooting

### "Missing Supabase environment variables"
- Check `.env` file exists and has correct values
- Restart development server after creating `.env`

### Photos not uploading
- Verify Storage bucket exists and is public
- Check Storage policies allow authenticated uploads

### Real-time not working
- Ensure Supabase Realtime is enabled for your project
- Check WebSocket connection in browser DevTools

### Navigation issues
- Clear cache: `npx expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## Deployment

### Web (Vercel/Netlify)

```bash
# Build web version
npx expo export:web

# Deploy the 'web-build' folder
```

### Mobile Apps (Expo EAS)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build
eas build --platform all
```

## Environment Variables for Deployment

Add these to your deployment platform:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests: `npm test`
5. Submit a pull request

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.









