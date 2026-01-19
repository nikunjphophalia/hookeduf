# Testing Guide for Hookeduf

## Manual Test Checklist

### Phase 1: Authentication

#### Test 1.1: Email Sign Up
1. Open the app
2. Click "Sign Up" if not already on sign up screen
3. Enter:
   - Email: `test@example.com`
   - Password: `password123` (at least 6 characters)
4. Click "Sign Up"
5. **Expected:** Alert shows "Account created! Please check your email to verify."
6. **Verify in Supabase Dashboard:**
   - Go to Authentication → Users
   - User should appear with email `test@example.com`
   - Check profiles table - profile should be auto-created

#### Test 1.2: Email Sign In
1. On Auth screen, ensure "Sign In" mode is active
2. Enter:
   - Email: `test@example.com`
   - Password: `password123`
3. Click "Sign In"
4. **Expected:** Redirected to ProfileSetup screen

#### Test 1.3: Google OAuth (if configured)
1. Click "Continue with Google"
2. **Expected:** Browser opens for Google sign-in
3. Complete Google sign-in
4. **Expected:** Redirected back to app, then to ProfileSetup

### Phase 2: Profile Setup

#### Test 2.1: Create Profile
1. On ProfileSetup screen, fill in:
   - Full Name: `John Doe`
   - Bio: `Love hiking and reading`
   - Age: `28`
   - Location: `New York`
   - Interests: `hiking, reading, coding`
2. Click "Add Photos"
3. Select 2-3 photos from your device
4. **Expected:** Photos appear in the preview
5. Click "Save Profile"
6. **Expected:** 
   - Alert shows "Success! Profile saved!"
   - Redirected to Discover screen
7. **Verify in Supabase Dashboard:**
   - Go to Table Editor → profiles
   - Find your user_id
   - Verify all fields are saved correctly
   - Go to Storage → profile-photos bucket
   - Verify photos are uploaded
   - Go to Table Editor → photos
   - Verify photo records are created with correct URLs

#### Test 2.2: Edit Profile (from Settings)
1. Navigate to Settings screen
2. Click "Edit Profile"
3. Modify bio or other fields
4. Click "Save Profile"
5. **Expected:** Changes saved, redirected back

### Phase 3: Discovery & Swiping

#### Test 3.1: View Discoverable Profiles
1. On Discover screen
2. **Expected:** Profile card appears (if other users exist)
3. Swipe through photos horizontally
4. **Verify in Supabase Dashboard:**
   - Query should exclude:
     - Your own profile
     - Profiles you've already swiped
     - Non-public profiles

#### Test 3.2: Like a Profile
1. On a profile card, click the heart (♥) button
2. **Expected:** Card disappears, next profile appears
3. **Verify in Supabase Dashboard:**
   - Go to Table Editor → swipes
   - Find record with your user_id as swiper_id
   - Verify `liked = true`

#### Test 3.3: Pass on a Profile
1. On a profile card, click the X (✕) button
2. **Expected:** Card disappears, next profile appears
3. **Verify in Supabase Dashboard:**
   - Check swipes table
   - Verify `liked = false`

### Phase 4: Matches

#### Test 4.1: Create a Match
**Prerequisites:** You need two test accounts

**Setup:**
1. Create two accounts: `user1@test.com` and `user2@test.com`
2. Complete profiles for both
3. Sign in as user1
4. Like user2's profile
5. Sign out, sign in as user2
6. Like user1's profile

**Expected:**
- Alert shows "🎉 It's a Match!"
- Message: "You and [name] liked each other!"

**Verify in Supabase Dashboard:**
- Go to Table Editor → matches
- Verify match record created with user_a and user_b

#### Test 4.2: View Matches
1. Navigate to Matches screen
2. **Expected:** List of all matches appears
3. Each match shows:
   - Profile photo (or placeholder)
   - Name
   - Match date

### Phase 5: Chat

#### Test 5.1: Open Chat
1. On Matches screen, tap a match
2. **Expected:** Chat screen opens with match's name in header

#### Test 5.2: Send Message
1. Type a message: `Hello!`
2. Click "Send"
3. **Expected:** 
   - Message appears in chat
   - Your message on right (blue)
   - Other person's on left (gray)

**Verify in Supabase Dashboard:**
- Go to Table Editor → messages
- Verify message record created with:
  - match_id
  - sender_id (your user_id)
  - text: "Hello!"

#### Test 5.3: Real-time Updates
**Prerequisites:** Two devices/browsers with different accounts

1. Open chat on both devices (same match)
2. Send message from device 1
3. **Expected on device 2:** Message appears automatically without refresh

### Phase 6: Settings

#### Test 6.1: View Settings
1. Navigate to Settings screen
2. **Expected:** Shows:
   - Your avatar
   - Name and email
   - Edit Profile button
   - Report/Block buttons
   - Sign Out button

#### Test 6.2: Sign Out
1. Click "Sign Out"
2. Confirm in alert
3. **Expected:** 
   - Redirected to Auth screen
   - Session cleared

**Verify in Supabase Dashboard:**
- Session should be invalidated

## Automated Tests

### Run Tests
```bash
npm test
```

### Expected Output
```
PASS  src/screens/__tests__/Auth.test.tsx
  AuthScreen
    ✓ renders correctly
    ✓ switches between sign in and sign up
    ✓ validates email and password on submit
    ✓ calls signInWithEmail when form is submitted with valid data

Test Suites: 1 passed, 1 total
Tests:       4 passed, 4 total
```

## Common Issues & Solutions

### Issue: "Missing Supabase environment variables"
**Solution:** Create `.env` file with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### Issue: Photos not uploading
**Solution:** 
- Check Storage bucket `profile-photos` exists and is public
- Verify Storage policies allow INSERT for authenticated users

### Issue: Real-time chat not updating
**Solution:**
- Verify Supabase Realtime is enabled
- Check network tab for WebSocket connection
- Ensure match_id is correctly passed to subscription

### Issue: Profile not appearing in discovery
**Solution:**
- Verify profile `is_public = true`
- Check you haven't already swiped this profile
- Verify profile has required fields (full_name, bio)

## Testing on Different Platforms

### Web
```bash
npm start
# Press 'w' for web
```

### iOS Simulator
```bash
npm start
# Press 'i' for iOS (requires Xcode)
```

### Android Emulator
```bash
npm start
# Press 'a' for Android (requires Android Studio)
```









