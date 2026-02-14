import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Validate Firebase configuration
function validateFirebaseConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID

  if (!apiKey || !authDomain || !projectId) {
    console.error('Firebase Config Check:', {
      apiKey: apiKey ? 'SET' : 'MISSING',
      authDomain: authDomain ? 'SET' : 'MISSING',
      projectId: projectId ? 'SET' : 'MISSING',
    })
    
    throw new Error(
      `❌ FIREBASE SETUP ERROR: Missing required environment variables.\n\n` +
      'Please ensure your .env.local file contains:\n' +
      '- NEXT_PUBLIC_FIREBASE_API_KEY\n' +
      '- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN\n' +
      '- NEXT_PUBLIC_FIREBASE_PROJECT_ID\n\n' +
      'After updating .env.local, restart your dev server.\n' +
      'Get your credentials at: https://console.firebase.google.com'
    )
  }

  // Check for placeholder values
  if (apiKey.includes('your_firebase') || authDomain.includes('your_project')) {
    throw new Error(
      '❌ FIREBASE SETUP ERROR: Please replace placeholder values in .env.local with your actual Firebase credentials.'
    )
  }
}

// Initialize Firebase with error handling
let app
let auth
let db
let storage

try {
  // Only validate on client side
  if (typeof window !== 'undefined') {
    validateFirebaseConfig()
  }
  
  // Initialize Firebase
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()
  
  // Initialize services
  auth = getAuth(app)
  db = getFirestore(app)
  storage = getStorage(app)
} catch (error) {
  console.error('Firebase initialization error:', error)
  // Create stub objects to prevent undefined errors
  app = null as any
  auth = null as any
  db = null as any
  storage = null as any
}

export { auth, db, storage }
export default app
