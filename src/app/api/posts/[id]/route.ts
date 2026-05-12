import { NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import type { Post } from '@/lib/types';

interface Params {
  id: string;
}

// GET a single Post
export async function GET(request: Request, context: { params: Params }) {
  try {
    const { id } = context.params;
    const postRef = adminDb.collection('posts').doc(id);
    const postSnap = await postRef.get();

    if (!postSnap.exists) {
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    const post = { id: postSnap.id, ...postSnap.data() } as Post;
    return NextResponse.json(post, { status: 200 });
  } catch (error) {
    console.error(`Error fetching post ${context.params.id}:`, error);
    return NextResponse.json({ message: 'Could not fetch post' }, { status: 500 });
  }
}

// UPDATE a Post
export async function PATCH(request: Request, context: { params: Params }) {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }
  const token = authorization.split('Bearer ')[1];
  
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    const userId = decodedToken.uid;
    const { id } = context.params;
    
    const postRef = adminDb.collection('posts').doc(id);
    const postSnap = await postRef.get();

    if (!postSnap.exists) {
        return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }
    
    const post = postSnap.data() as Post;
    if (post.userId !== userId) {
        return NextResponse.json({ message: 'Forbidden: You do not own this post' }, { status: 403 });
    }

    const body = await request.json();
    const { title, content, published } = body;

    const updateData: {[key: string]: any} = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (published !== undefined) updateData.published = published;
    
    if (Object.keys(updateData).length > 0) {
      updateData.updatedAt = FieldValue.serverTimestamp();
      await postRef.update(updateData);
    }
    
    const updatedPostSnap = await postRef.get();
    const updatedPost = { id: updatedPostSnap.id, ...updatedPostSnap.data() };

    return NextResponse.json(updatedPost, { status: 200 });
  } catch (error: any) {
     if (error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
      return NextResponse.json({ message: 'Unauthorized: Invalid token' }, { status: 401 });
    }
    console.error(`Error updating post ${context.params.id}:`, error);
    return NextResponse.json({ message: 'Could not update post' }, { status: 500 });
  }
}

// DELETE a Post
export async function DELETE(request: Request, context: { params: Params }) {
    const authorization = request.headers.get('Authorization');
    if (!authorization?.startsWith('Bearer ')) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const token = authorization.split('Bearer ')[1];

    try {
        const decodedToken = await adminAuth.verifyIdToken(token);
        const userId = decodedToken.uid;
        const { id } = context.params;

        const postRef = adminDb.collection('posts').doc(id);
        const postSnap = await postRef.get();

        if (!postSnap.exists) {
            return new NextResponse(null, { status: 204 }); // Already gone
        }

        const post = postSnap.data() as Post;
        if (post.userId !== userId) {
            return NextResponse.json({ message: 'Forbidden: You do not own this post' }, { status: 403 });
        }

        await postRef.delete();

        return new NextResponse(null, { status: 204 });
    } catch (error: any) {
        if (error.code === 'auth/id-token-expired' || error.code === 'auth/argument-error') {
            return NextResponse.json({ message: 'Unauthorized: Invalid token' }, { status: 401 });
        }
        console.error(`Error deleting post ${context.params.id}:`, error);
        return NextResponse.json({ message: 'Could not delete post' }, { status: 500 });
    }
}
