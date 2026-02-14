import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  updateProfile,
  sendPasswordResetEmail as firebaseSendPasswordResetEmail,
  sendEmailVerification,
  applyActionCode,
  verifyPasswordResetCode,
  confirmPasswordReset,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from './config'
// Email service imports - commented out to prevent build errors
// Uncomment when email service is fully configured
// import { sendVerificationEmail, sendWelcomeEmail, sendPasswordResetEmail as sendCustomPasswordResetEmail } from '../email/email-service'

export interface UserData {
  uid: string
  email: string
  displayName: string | null
  role: 'teacher' | 'admin'
  createdAt: any
  updatedAt: any
}

/**
 * Sign up a new user with email verification
 */
export async function signUp(email: string, password: string, displayName: string, role: 'teacher' | 'admin' = 'teacher') {
  try {
    console.log('Starting signup process...')
    
    // Create user with email and password
    console.log('Creating user with email and password...')
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user
    console.log('User created successfully:', user.uid)

    // Update profile
    console.log('Updating user profile...')
    await updateProfile(user, { displayName })
    console.log('Profile updated successfully')

    // Send email verification
    try {
      await sendEmailVerification(user)
      console.log('📧 Email verification sent via Firebase')
      
      // Custom welcome email disabled temporarily
      // await sendWelcomeEmail(email, displayName)
      // console.log('📧 Welcome email sent')
    } catch (emailError) {
      console.error('⚠️ Email send error (non-critical):', emailError)
    }

    // Get ID token and set secure cookie
    console.log('Getting ID token...')
    const token = await user.getIdToken()
    if (typeof window !== 'undefined') {
      const isProduction = process.env.NODE_ENV === 'production'
      document.cookie = `firebase-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax${isProduction ? '; secure' : ''}`
    }
    console.log('Token set successfully')

    // Create user document in Firestore
    console.log('Creating user document in Firestore...')
    const userData: UserData = {
      uid: user.uid,
      email: user.email!,
      displayName,
      role,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    try {
      await setDoc(doc(db, 'users', user.uid), userData)
      console.log('User document created successfully')
    } catch (firestoreError: any) {
      console.error('Firestore error (non-critical):', firestoreError)
      // Continue anyway - user is created in Auth
      console.warn('Continuing without Firestore document - you may need to set up Firestore rules')
    }

    return { user, userData }
  } catch (error: any) {
    console.error('Signup error:', error)
    throw new Error(error.message || 'Failed to sign up')
  }
}

/**
 * Sign in existing user
 */
export async function signIn(email: string, password: string) {
  try {
    console.log('🔐 Signing in user...')
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user
    console.log('✅ User signed in:', user.email)

    // Get ID token and set cookie
    const token = await user.getIdToken()
    if (typeof window !== 'undefined') {
      document.cookie = `firebase-token=${token}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`
    }

    // Try to get user data from Firestore (non-critical)
    let userData: UserData | null = null
    try {
      console.log('📄 Fetching user data from Firestore...')
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      userData = userDoc.exists() ? userDoc.data() as UserData : null
      if (userData) {
        console.log('✅ User data fetched successfully')
      } else {
        console.warn('⚠️ No user document found in Firestore')
      }
    } catch (firestoreError: any) {
      console.warn('⚠️ Firestore error (non-critical):', firestoreError.message)
      // Create basic user data from auth
      userData = {
        uid: user.uid,
        email: user.email!,
        displayName: user.displayName,
        role: 'teacher',
        createdAt: null,
        updatedAt: null,
      }
    }

    return { user, userData }
  } catch (error: any) {
    console.error('❌ Sign in error:', error.message)
    throw new Error(error.message || 'Failed to sign in')
  }
}

/**
 * Sign out current user
 */
export async function logOut() {
  try {
    await signOut(auth)
    
    // Clear auth cookie
    if (typeof window !== 'undefined') {
      document.cookie = 'firebase-token=; path=/; max-age=0'
    }
  } catch (error: any) {
    throw new Error(error.message || 'Failed to sign out')
  }
}

/**
 * Get current user
 */
export function getCurrentUser(): User | null {
  return auth.currentUser
}

/**
 * Listen to auth state changes
 */
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback)
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string) {
  try {
    await firebaseSendPasswordResetEmail(auth, email)
    // Custom email disabled temporarily
    // const resetLink = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`
    // await sendCustomPasswordResetEmail(email, resetLink)
  } catch (error: any) {
    throw new Error(error.message || 'Failed to send password reset email')
  }
}

/**
 * Verify email with action code
 */
export async function verifyEmail(actionCode: string) {
  try {
    await applyActionCode(auth, actionCode)
    return { success: true }
  } catch (error: any) {
    throw new Error(error.message || 'Failed to verify email')
  }
}

/**
 * Confirm password reset
 */
export async function confirmPasswordResetWithCode(actionCode: string, newPassword: string) {
  try {
    await confirmPasswordReset(auth, actionCode, newPassword)
    return { success: true }
  } catch (error: any) {
    throw new Error(error.message || 'Failed to reset password')
  }
}

/**
 * Get user data from Firestore
 */
export async function getUserData(uid: string): Promise<UserData | null> {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid))
    if (userDoc.exists()) {
      return userDoc.data() as UserData
    }
    return null
  } catch (error) {
    console.error('Error getting user data:', error)
    return null
  }
}
