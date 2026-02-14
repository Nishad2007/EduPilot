# Firebase Storage Setup Guide

## Overview
Firebase Storage is configured and ready for file uploads. You just need to deploy the security rules.

## 📋 What's Already Done
✅ Storage initialized in `src/lib/firebase/config.ts`
✅ Security rules created in `storage.rules`
✅ File validation helpers in `src/lib/security/validation.ts`

## 🚀 Deployment Steps

### 1. Deploy Storage Rules
```bash
# Install Firebase CLI if not already installed
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project
firebase init storage

# Select your project: edupilot-dac2e
# Use existing storage.rules file

# Deploy the rules
firebase deploy --only storage
```

### 2. Storage Structure
Your storage is organized as follows:
```
/users/{userId}/profile/{fileName}          - User profile images
/assessments/{teacherId}/{assessmentId}/    - Assessment files
/classes/{teacherId}/{classId}/             - Class materials  
/submissions/{studentId}/{submissionId}/    - Student submissions
```

### 3. Security Rules Summary
- **Profile Images**: 10MB max, images only, user can only upload their own
- **Assessments**: 10MB max, PDF/Documents, teacher owns files
- **Class Materials**: 10MB max, PDF/Documents/Images, teacher owns files
- **Submissions**: 20MB max, PDF/Documents, authenticated users only

### 4. Usage Example

```typescript
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { storage } from '@/lib/firebase/config'

// Upload profile image
async function uploadProfileImage(userId: string, file: File) {
  const storageRef = ref(storage, `users/${userId}/profile/${file.name}`)
  await uploadBytes(storageRef, file)
  const url = await getDownloadURL(storageRef)
  return url
}

// Upload assessment file
async function uploadAssessmentFile(
  teacherId: string, 
  assessmentId: string, 
  file: File
) {
  const storageRef = ref(
    storage, 
    `assessments/${teacherId}/${assessmentId}/${file.name}`
  )
  await uploadBytes(storageRef, file)
  const url = await getDownloadURL(storageRef)
  return url
}
```

### 5. File Upload Component Example

```typescript
import { validateFileUpload } from '@/lib/security/validation'

function FileUploadComponent() {
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file
    const { valid, error } = validateFileUpload(file, {
      maxSize: 10 * 1024 * 1024, // 10MB
      allowedTypes: ['image/*', 'application/pdf']
    })

    if (!valid) {
      alert(error)
      return
    }

    // Upload file
    try {
      const url = await uploadProfileImage(userId, file)
      console.log('File uploaded:', url)
    } catch (error) {
      console.error('Upload error:', error)
    }
  }

  return <input type="file" onChange={handleFileUpload} />
}
```

## 📊 Storage Quotas (Free Tier)
- **Stored data**: 5GB
- **Downloaded data**: 1GB/day
- **Upload operations**: 20,000/day
- **Download operations**: 50,000/day

## 🔐 Security Best Practices
✅ Validate file size before upload
✅ Validate file type before upload
✅ Sanitize file names
✅ Use authenticated users only
✅ Implement rate limiting on upload endpoints

## ⚡ Production Ready
Your storage setup is production-ready once you deploy the rules!

```bash
firebase deploy --only storage
```
