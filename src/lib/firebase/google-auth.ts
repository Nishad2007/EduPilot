import { GoogleAuthProvider, signInWithPopup, linkWithPopup } from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './config'
import { UserData } from './auth'

const googleProvider = new GoogleAuthProvider()

/**
 * Sign in with Google OAuth
 */
export async function signInWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider)
    const user = result.user

    // Get ID token and set cookie
    const token = await user.getIdToken()
    if (typeof window !== 'undefined') {
      document.cookie = `firebase-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax; secure`
    }

    // Check if user document exists
    const userDoc = await getDoc(doc(db, 'users', user.uid))
    
    if (!userDoc.exists()) {
      // Create new user document for first-time Google sign-in
      const userData: UserData = {
        uid: user.uid,
        email: user.email!,
        displayName: user.displayName,
        role: 'teacher',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }

      try {
        await setDoc(doc(db, 'users', user.uid), userData)
        console.log('✅ User document created successfully')
      } catch (firestoreError) {
        console.error('⚠️ Firestore error (non-critical):', firestoreError)
      }

      return { user, userData, isNewUser: true }
    }

    const userData = userDoc.data() as UserData
    return { user, userData, isNewUser: false }
  } catch (error: any) {
    console.error('Google sign-in error:', error)
    throw new Error(error.message || 'Failed to sign in with Google')
  }
}

/**
 * Link existing account with Google
 */
export async function linkAccountWithGoogle() {
  try {
    if (!auth.currentUser) {
      throw new Error('No user signed in')
    }

    const result = await linkWithPopup(auth.currentUser, googleProvider)
    return { success: true, user: result.user }
  } catch (error: any) {
    console.error('Link Google account error:', error)
    throw new Error(error.message || 'Failed to link Google account')
  }
}
