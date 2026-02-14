import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  QueryConstraint,
  serverTimestamp,
  Timestamp,
  WhereFilterOp,
} from 'firebase/firestore'
import { db } from './config'

/**
 * Generic Firestore CRUD operations
 */

// Create document
export async function createDocument(collectionName: string, data: any, docId?: string) {
  try {
    const dataWithTimestamp = {
      ...data,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    }

    if (docId) {
      await setDoc(doc(db, collectionName, docId), dataWithTimestamp)
      return docId
    } else {
      const docRef = await addDoc(collection(db, collectionName), dataWithTimestamp)
      return docRef.id
    }
  } catch (error) {
    console.error('Error creating document:', error)
    throw error
  }
}

// Read document
export async function getDocument(collectionName: string, docId: string) {
  try {
    const docRef = doc(db, collectionName, docId)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() }
    }
    return null
  } catch (error) {
    console.error('Error getting document:', error)
    throw error
  }
}

// Update document
export async function updateDocument(collectionName: string, docId: string, data: any) {
  try {
    const docRef = doc(db, collectionName, docId)
    await updateDoc(docRef, {
      ...data,
      updated_at: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error updating document:', error)
    throw error
  }
}

// Delete document
export async function deleteDocument(collectionName: string, docId: string) {
  try {
    await deleteDoc(doc(db, collectionName, docId))
  } catch (error) {
    console.error('Error deleting document:', error)
    throw error
  }
}

// Query documents
export async function queryDocuments(
  collectionName: string,
  filters: Array<{ field: string; operator: WhereFilterOp; value: any }> = [],
  orderByField?: string,
  orderDirection: 'asc' | 'desc' = 'desc',
  limitCount?: number
) {
  try {
    const constraints: QueryConstraint[] = []

    // Add where clauses
    filters.forEach(({ field, operator, value }) => {
      constraints.push(where(field, operator, value))
    })

    // Add order by
    if (orderByField) {
      constraints.push(orderBy(orderByField, orderDirection))
    }

    // Add limit
    if (limitCount) {
      constraints.push(limit(limitCount))
    }

    const q = query(collection(db, collectionName), ...constraints)
    const querySnapshot = await getDocs(q)

    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error('Error querying documents:', error)
    throw error
  }
}

// Get all documents in a collection
export async function getAllDocuments(collectionName: string) {
  try {
    const querySnapshot = await getDocs(collection(db, collectionName))
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }))
  } catch (error) {
    console.error('Error getting all documents:', error)
    throw error
  }
}

// Batch operations helper
export async function batchCreate(collectionName: string, documents: any[]) {
  try {
    const promises = documents.map((data) => createDocument(collectionName, data))
    return await Promise.all(promises)
  } catch (error) {
    console.error('Error in batch create:', error)
    throw error
  }
}

// Convert Firestore Timestamp to ISO string
export function timestampToString(timestamp: Timestamp | any): string {
  if (timestamp?.toDate) {
    return timestamp.toDate().toISOString()
  }
  return new Date().toISOString()
}
