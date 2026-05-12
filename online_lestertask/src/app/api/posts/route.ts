import { NextResponse } from 'next/server';
import { getAdminDb, getAdminAuth } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import type { Post } from '@/lib/types';

// GET all Posts
export async function GET() {
  try {
    const adminDb = getAdminDb();
    const snapshot = await adminDb
      .collection('posts')
      .orderBy('createdAt', 'desc')
      .get();
    
    if (snapshot.empty) {
      return NextResponse.json([], { status: 200 });
    }

    const posts: Post[] = [];
    snapshot.forEach(doc => {
      posts.push({ id: doc.id, ...doc.data() } as Post);
    });

    return NextResponse.json(posts, { status: 200 });
  } catch (error) {
    console.error('Error fetching posts:', error);
    if (error instanceof Error && error.message.includes('Firebase Admin SDK is not initialized')) {
      return NextResponse.json({ 
        message: 'Service temporarily unavailable. Please configure Firebase credentials.' 
      }, { status: 503 });
    }
    return NextResponse.json({ message: 'Could not fetch posts' }, { status: 500 });
  }
}

// CREATE a new Post
export async function POST(request: Request) {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  
  const token = authorization.split('Bearer ')[1];
  
  try {
    const adminAuth = getAdminAuth();
    const adminDb = getAdminDb();
    
    const decodedToken = await adminAuth.verifyIdToken(token);
    const userId = decodedToken.uid;

    const body = await request.json();
    const { title, content } = body;

    if (!title) {
        return NextResponse.json({ message: 'Title is required' }, { status: 400 });
    }

    const newPostRef = adminDb.collection('posts').doc();
    const newPostData = {
      title,
      content: content || null,
      published: false, // Default to not published
      userId,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await newPostRef.set(newPostData);
    
    const postSnapshot = await newPostRef.get();
    const createdPost = { id: postSnapshot.id, ...postSnapshot.data() };

    return NextResponse.json(createdPost, { status: 201 });
  } catch (error: any) {
    if (error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
      return NextResponse.json({ message: 'Unauthorized: Invalid token' }, { status: 401 });
    }
    if (error.message.includes('Firebase Admin SDK is not initialized')) {
      return NextResponse.json({ 
        message: 'Service temporarily unavailable. Please configure Firebase credentials.' 
      }, { status: 503 });
    }
    console.error('Error creating post:', error);
    return NextResponse.json({ message: 'Could not create post' }, { status: 500 });
  }
}
