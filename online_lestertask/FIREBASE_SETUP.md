# Firebase Integration Setup Guide

This guide will help you set up the Firebase integration for the online version of LesterTask.

## Prerequisites

1. A Firebase project (create one at [https://console.firebase.google.com](https://console.firebase.google.com))
2. Node.js and npm installed
3. Basic knowledge of Firebase services

## Step 1: Firebase Project Setup

### 1.1 Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project"
3. Enter your project name (e.g., "lestertask-online")
4. Enable Google Analytics if desired
5. Click "Create project"

### 1.2 Enable Firebase Services
In your Firebase project, enable the following services:

#### Authentication
1. Go to Authentication → Sign-in method
2. Enable Email/Password provider
3. Enable Google provider (and others as needed)
4. Configure authorized domains:
   - `localhost` (for development)
   - Your production domain

#### Firestore Database
1. Go to Firestore Database
2. Create a new database
3. Choose location (select one closest to your users)
4. Start in test mode (you can secure it later)
5. Set up security rules (see Security Rules section)

#### Cloud Storage
1. Go to Storage
2. Create a new bucket
3. Set up security rules (see Security Rules section)

### 1.3 Get Firebase Configuration
1. Go to Project Settings → General
2. Under "Your apps", click the web app icon (</>)
3. Register your app (e.g., "lestertask-web")
4. Copy the Firebase configuration object

## Step 2: Environment Configuration

### 2.1 Update .env.local
Replace the placeholder values in `.env.local` with your actual Firebase configuration:

```env
# Firebase Client SDK Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your-actual-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id

# Firebase Admin SDK Configuration
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nYOUR_ACTUAL_PRIVATE_KEY\n-----END PRIVATE KEY-----

# Additional Firebase Configuration
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 2.2 Generate Service Account Key
1. Go to Project Settings → Service accounts
2. Click "Generate new private key"
3. Save the JSON file securely
4. Copy the `private_key` and `client_email` from the JSON file
5. Update the `.env.local` file with these values

## Step 3: Security Rules

### 3.1 Firestore Security Rules
Create a file `firestore.rules` in your project root:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own documents
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Projects - users can access their own projects
    match /projects/{projectId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    
    // Tasks - users can access tasks in their projects
    match /tasks/{taskId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
    
    // Analytics - users can write their own analytics
    match /analytics/{analyticsId} {
      allow read, write: if request.auth != null && 
        request.auth.uid == resource.data.userId;
      allow create: if request.auth != null;
    }
  }
}
```

### 3.2 Storage Security Rules
Create a file `storage.rules` in your project root:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Users can only access their own files
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Public uploads (if needed)
    match /public/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Step 4: Install Dependencies

```bash
cd online_lestertask
npm install
```

## Step 5: Run the Application

### Development
```bash
npm run dev
```

The application will be available at `http://localhost:9002`

### Production Build
```bash
npm run build
npm start
```

## Features Overview

### Authentication Features
- **Email/Password Authentication**: Sign up and login with email and password
- **Social Authentication**: Login with Google, GitHub, Twitter
- **Password Reset**: Send password reset emails
- **Email Verification**: Verify user email addresses
- **Profile Management**: Update user profiles and preferences
- **Account Management**: Activate/deactivate accounts, update settings

### Database Features
- **Real-time Data**: Live updates using Firestore listeners
- **Offline Support**: Automatic offline data synchronization
- **Batch Operations**: Efficient bulk operations
- **Complex Queries**: Advanced querying capabilities
- **File Storage**: Cloud Storage for user files and uploads

### User Management
- **User Profiles**: Complete user profile management
- **Preferences**: Customizable user preferences
- **Activity Tracking**: User activity and analytics
- **Security**: Account security features

## API Reference

### Authentication Service
```typescript
import { authService } from '@/lib/firebase/auth';

// Sign up
await authService.signUp('user@example.com', 'password', 'John Doe');

// Sign in
await authService.signIn('user@example.com', 'password');

// Social sign in
await authService.signInWithGoogle();

// Password reset
await authService.resetPassword('user@example.com');

// Update profile
await authService.updateProfile({ displayName: 'New Name' });
```

### Database Service
```typescript
import { createService } from '@/lib/firebase/services';

// Create a custom service
const taskService = createService('tasks');

// Create a task
await taskService.create({ title: 'New Task', userId: 'user123' });

// Get all tasks
const tasks = await taskService.getAll();

// Real-time subscription
const unsubscribe = taskService.subscribe((data) => {
  console.log('Tasks updated:', data);
});

// Update a task
await taskService.update('task123', { completed: true });
```

### Storage Service
```typescript
import { storageService } from '@/lib/firebase/services';

// Upload a file
const fileUrl = await storageService.uploadFile(file, 'profile.jpg');

// Delete a file
await storageService.deleteFile('profile.jpg');

// List files
const files = await storageService.listFiles();
```

## Deployment

### Firebase Hosting
1. Install Firebase CLI: `npm install -g firebase-tools`
2. Login: `firebase login`
3. Initialize: `firebase init hosting`
4. Deploy: `firebase deploy`

### Vercel/Netlify
1. Connect your repository
2. Set environment variables
3. Deploy automatically

## Troubleshooting

### Common Issues

#### Firebase Configuration Error
```
Firebase configuration is missing or incomplete
```
- Check that all `NEXT_PUBLIC_FIREBASE_*` variables are set in `.env.local`
- Restart the development server after making changes

#### Permission Denied Errors
- Check Firestore and Storage security rules
- Ensure user is authenticated
- Verify user has proper permissions

#### Storage Issues
- Check Storage bucket name in configuration
- Verify Storage security rules
- Ensure proper file paths

### Debug Mode
Add this to your `.env.local` for debugging:
```env
DEBUG=firebase*
```

## Support

For issues and questions:
1. Check Firebase documentation
2. Review console logs for errors
3. Verify configuration settings
4. Check network connectivity

## Next Steps

1. Set up Firebase project
2. Configure environment variables
3. Test authentication features
4. Implement custom business logic
5. Deploy to production

---

This setup provides a solid foundation for your cloud-based LesterTask application with comprehensive Firebase integration.
