
'use server';

import { db, storage } from '@/lib/firebase/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { USE_REAL_AUTH, MOCK_USER_ID_FOR_APP_ACCESS } from '@/contexts/AuthContext';

export interface PublishResult {
  success: boolean;
  message: string;
  postId?: string;
}

// This function needs the raw FormData from the client
export async function handlePublish(formData: FormData): Promise<PublishResult> {
  // We cannot get user from useAuth() here as it's a client hook.
  // The client must pass the userId in the formData.
  const userId = formData.get('userId') as string;
  const effectiveUserId = USE_REAL_AUTH ? userId : MOCK_USER_ID_FOR_APP_ACCESS;

  // Add checks for db and storage initialization
  if (!db || !storage) {
    console.error('[handlePublish] Firebase DB or Storage service is not initialized.');
    return { success: false, message: 'Database or Storage service is unavailable. Please try again later.' };
  }
  
  if (!effectiveUserId) {
    console.error('[handlePublish] User ID is missing.');
    return { success: false, message: 'User not authenticated. Cannot publish.' };
  }

  console.log(`[handlePublish] Action started for UID: ${effectiveUserId}`);

  const caption = formData.get('caption') as string;
  const imageFile = formData.get('imageFile') as File;
  const platforms = formData.getAll('platforms') as string[];

  if (!imageFile || imageFile.size === 0) {
    return { success: false, message: 'Image file is missing.' };
  }
  if (!caption) {
    return { success: false, message: 'Caption is required.' };
  }
  if (platforms.length === 0) {
    return { success: false, message: 'Please select at least one platform.' };
  }

  try {
    // 1. Upload image to Firebase Storage
    const postId = uuidv4();
    const imageFileName = `${uuidv4()}-${imageFile.name}`;
    const storageRef = ref(storage, `posts/${effectiveUserId}/${postId}/${imageFileName}`);
    
    console.log(`[handlePublish] Uploading image to: ${storageRef.fullPath}`);
    // A more robust way to get the buffer in a server environment
    const bytes = await imageFile.arrayBuffer();
    const imageBuffer = Buffer.from(bytes);

    const snapshot = await uploadBytes(storageRef, imageBuffer, {
      contentType: imageFile.type,
    });
    const imageUrl = await getDownloadURL(snapshot.ref);
    console.log(`[handlePublish] Image uploaded successfully. URL: ${imageUrl}`);

    // 2. Save post data to Firestore
    const postData = {
      userId: effectiveUserId,
      caption,
      imageUrl,
      platforms,
      status: 'draft', // We'll change this to 'published' when we actually send to platforms
      createdAt: serverTimestamp(),
    };

    console.log('[handlePublish] Saving post data to Firestore:', postData);
    const docRef = await addDoc(collection(db, 'posts'), postData);
    console.log(`[handlePublish] Post saved successfully with ID: ${docRef.id}`);

    return {
      success: true,
      message: 'Post saved successfully as a draft!',
      postId: docRef.id,
    };
  } catch (error: any) {
    console.error('[handlePublish] An error occurred:', error);
    return {
      success: false,
      message: `An unexpected error occurred: ${error.message || 'Unknown error'}`,
    };
  }
}
