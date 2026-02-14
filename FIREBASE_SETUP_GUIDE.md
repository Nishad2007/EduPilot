# 🔥 Firebase Setup Guide - EduPilot AI

## 🚀 Quick Start (5 Minutes)

Your app has been **successfully migrated from Supabase to Firebase**! Follow these steps to get it running.

---

## Step 1: Create Firebase Project

1. Go to **[Firebase Console](https://console.firebase.google.com)**
2. Click **"Add project"** or **"Create a project"**
3. Enter project details:
   - **Project name**: `edupilot-ai` (or your preferred name)
   - **Analytics**: Enable (recommended)
   - **Google Analytics account**: Choose or create one
4. Click **"Create project"**
5. Wait 1-2 minutes for setup to complete

---

## Step 2: Enable Authentication

1. In Firebase Console, go to **Build → Authentication**
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Enable **"Email/Password"**:
   - Click on "Email/Password"
   - Toggle "Enable"
   - Click "Save"

---

## Step 3: Create Firestore Database

1. In Firebase Console, go to **Build → Firestore Database**
2. Click **"Create database"**
3. Choose mode:
   - **Production mode** (for production)
   - **Test mode** (for development - easier to start)
4. Choose location (select closest to you)
5. Click **"Enable"**

### Set up Security Rules (Important!)

After creating the database, go to **Rules** tab and paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection - users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Classes - teachers can manage their own classes
    match /classes/{classId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (request.auth.uid == resource.data.teacher_id || 
         request.auth.uid == request.resource.data.teacher_id);
    }
    
    // Students - teachers can manage students in their classes
    match /students/{studentId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Assessments - teachers can manage their assessments
    match /assessments/{assessmentId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (request.auth.uid == resource.data.teacher_id || 
         request.auth.uid == request.resource.data.teacher_id);
    }
    
    // Attendance records
    match /attendance/{recordId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Engagement logs
    match /engagement_logs/{logId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    
    // Recommendations
    match /recommendations/{recId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (request.auth.uid == resource.data.teacher_id || 
         request.auth.uid == request.resource.data.teacher_id);
    }
  }
}
```

Click **"Publish"** to save the rules.

---

## Step 4: Get Firebase Configuration

1. In Firebase Console, click the **⚙️ gear icon** → **Project settings**
2. Scroll down to **"Your apps"** section
3. Click the **Web icon (</>)** to add a web app
4. Register app:
   - **App nickname**: `edupilot-web`
   - **Firebase Hosting**: Optional (skip for now)
5. Click **"Register app"**
6. **Copy the config object** - you'll see something like:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "edupilot-ai.firebaseapp.com",
  projectId: "edupilot-ai",
  storageBucket: "edupilot-ai.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

---

## Step 5: Update .env.local File

Open your `.env.local` file and replace the values:

```bash
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=edupilot-ai.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=edupilot-ai
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=edupilot-ai.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890

# Firebase Admin SDK (Optional for now - for advanced features)
# FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@edupilot-ai.iam.gserviceaccount.com
# FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Key\n-----END PRIVATE KEY-----\n"

# OpenAI Configuration (Optional - AI features work with mock data without this)
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4-turbo-preview

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

### ⚠️ Important Notes:
- Replace ALL placeholder values with YOUR actual Firebase config
- Use the exact values from Step 4
- No quotes around values
- No extra spaces

---

## Step 6: Install Dependencies & Run

```bash
# Install all dependencies (including Firebase)
npm install

# Start development server
npm run dev
```

---

## Step 7: Test Your Setup

1. Open **http://localhost:3000** in your browser
2. You should see the **login page** (not an error!)
3. Click **"Sign up"**
4. Create a test account:
   - Name: Test Teacher
   - Email: test@teacher.com
   - Password: test123
5. After signup, you should be redirected to the **dashboard**

### ✅ Success Indicators:
- No errors in browser console
- Login/signup works
- Dashboard loads
- You can see all the panels (AI Assistant, Teaching Mode, etc.)

---

## 🔧 Optional: Firebase Admin SDK (For Advanced Features)

For server-side operations and AI features, you'll need the Admin SDK:

### Get Service Account Key:

1. In Firebase Console → **⚙️ Project Settings**
2. Go to **"Service accounts"** tab
3. Click **"Generate new private key"**
4. Click **"Generate key"** - a JSON file will download
5. Open the JSON file and copy these values to `.env.local`:

```bash
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour-Private-Key-Here\n-----END PRIVATE KEY-----\n"
```

**⚠️ Security Warning:**
- Never commit this file to Git
- Keep the JSON file secure
- Add `.env.local` to `.gitignore` (already done)

---

## 📊 Database Structure (Firestore Collections)

Your app uses these Firestore collections:

### Collections:
- **`users`** - Teacher profiles
- **`classes`** - Class information
- **`students`** - Student records
- **`assessments`** - Generated assessments
- **`attendance`** - Attendance records
- **`engagement_logs`** - Student engagement data
- **`recommendations`** - AI recommendations
- **`teaching_mode_history`** - Teaching mode changes

All collections are created automatically when you use the app!

---

## 🎯 What Changed from Supabase?

| Feature | Supabase | Firebase |
|---------|----------|----------|
| **Auth** | Supabase Auth | Firebase Auth ✅ |
| **Database** | PostgreSQL (SQL) | Firestore (NoSQL) ✅ |
| **Storage** | Supabase Storage | Firebase Storage ✅ |
| **API** | REST + Realtime | Firebase SDK ✅ |
| **Pricing** | Generous free tier | Generous free tier ✅ |

### Key Benefits:
- ✅ Better real-time capabilities
- ✅ Simpler setup (no SQL migrations needed)
- ✅ Automatic scaling
- ✅ Better mobile support
- ✅ Google Cloud infrastructure

---

## 🚨 Troubleshooting

### Error: "Missing NEXT_PUBLIC_FIREBASE_API_KEY"
- **Fix**: Update `.env.local` with your actual Firebase config
- **Check**: Make sure no values are "your_firebase_api_key"

### Error: "Firebase: Error (auth/invalid-api-key)"
- **Fix**: Double-check your API key from Firebase Console
- **Tip**: Copy-paste directly, no spaces

### Login/Signup not working
- **Check**: Firebase Authentication is enabled
- **Check**: Email/Password sign-in method is enabled
- **Check**: Browser console for specific errors

### Database permission errors
- **Fix**: Update Firestore security rules (see Step 3)
- **Check**: User is authenticated before accessing data

### Page keeps redirecting
- **Fix**: Clear cookies and try again
- **Code**: `document.cookie.split(";").forEach(c => document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"));`

---

## 📖 Next Steps

1. ✅ **Set up Firebase** (you're here!)
2. 📚 **Read the docs**: Check other `.md` files for features
3. 🎨 **Customize**: Update branding, colors, etc.
4. 🚀 **Deploy**: Use Vercel, Netlify, or Firebase Hosting
5. 📊 **Monitor**: Set up Firebase Analytics

---

## 🔗 Useful Links

- [Firebase Console](https://console.firebase.google.com)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Guides](https://firebase.google.com/docs/firestore)
- [Firebase Auth Guides](https://firebase.google.com/docs/auth)
- [Security Rules Guide](https://firebase.google.com/docs/firestore/security/get-started)

---

## 💡 Pro Tips

1. **Use Firestore Emulator** for local development:
   ```bash
   npm install -g firebase-tools
   firebase init emulators
   firebase emulators:start
   ```

2. **Enable Email Verification** (optional):
   - Go to Authentication → Templates
   - Customize verification email

3. **Set up Password Recovery**:
   - Already implemented in the app
   - Just customize the email template in Firebase Console

4. **Monitor Usage**:
   - Firebase Console → Usage and billing
   - Set up budget alerts

---

**Need Help?** Check `ENVIRONMENT_SETUP_CHECKLIST.txt` or create an issue!
