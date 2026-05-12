# LesterTask Online - Firebase Powered Version

This is the cloud-based version of LesterTask, powered by Firebase for authentication, real-time database, and cloud storage. This version provides a complete online experience with user management, data synchronization, and scalable infrastructure.

## 🌟 Features

### 🔐 Authentication & Security
- **Email/Password Authentication**: Secure user registration and login
- **Social Authentication**: Login with Google, GitHub, Twitter
- **Password Reset**: Automated password recovery emails
- **Email Verification**: Account verification system
- **Multi-factor Authentication Ready**: Framework for future MFA implementation
- **Session Management**: Secure user sessions with token refresh

### 🗄️ Cloud Database (Firestore)
- **Real-time Data**: Live updates across all connected devices
- **Offline Support**: Automatic data synchronization when online
- **Scalable Infrastructure**: Google Cloud powered database
- **Advanced Queries**: Complex querying capabilities with indexes
- **Batch Operations**: Efficient bulk data operations
- **Security Rules**: Fine-grained access control

### 📁 Cloud Storage
- **File Upload/Download**: Secure file storage for user content
- **Profile Pictures**: User avatar management
- **Attachments**: File attachments for tasks and projects
- **Public & Private Storage**: Flexible storage options
- **Security Rules**: Controlled access to files

### 📊 Analytics & Monitoring
- **User Activity Tracking**: Comprehensive user behavior analytics
- **Event Tracking**: Custom event tracking for business metrics
- **Performance Monitoring**: Application performance insights
- **Error Tracking**: Integrated error monitoring

### 🎯 User Management
- **User Profiles**: Complete user profile management
- **Preferences**: Customizable user settings and preferences
- **Account Management**: Activate/deactivate accounts
- **Role-based Access**: Framework for user roles and permissions

## 🚀 Quick Start

### 1. Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Firebase account
- Git

### 2. Setup Firebase Project
1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication, Firestore Database, and Cloud Storage
3. Get your Firebase configuration credentials
4. Generate service account key for admin access

### 3. Configure Environment
Copy `.env.example` to `.env.local` and update with your Firebase credentials:

```bash
cp .env.example .env.local
```

Update the following values:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`

### 4. Install Dependencies
```bash
npm install
```

### 5. Run Development Server
```bash
npm run dev
```

The application will be available at `http://localhost:9002`

## 📁 Project Structure

```
online_lestertask/
├── src/
│   ├── lib/
│   │   ├── firebase/
│   │   │   ├── firebase.ts          # Firebase initialization
│   │   │   ├── admin.ts             # Firebase Admin SDK
│   │   │   ├── auth.ts              # Authentication service
│   │   │   └── services.ts          # Database & storage services
│   │   └── ...
│   ├── app/                         # Next.js app router
│   ├── components/                  # React components
│   ├── context/                     # React contexts
│   └── hooks/                       # Custom hooks
├── firestore.rules                 # Firestore security rules
├── storage.rules                   # Storage security rules
├── firebase.json                   # Firebase configuration
├── firestore.indexes.json          # Firestore indexes
├── deploy-firebase.sh             # Unix deployment script
├── deploy-firebase.bat            # Windows deployment script
└── FIREBASE_SETUP.md              # Detailed setup guide
```

## 🔧 Development

### Available Scripts
```bash
# Development
npm run dev                    # Start development server
npm run build                  # Build for production
npm run start                  # Start production server
npm run lint                   # Run ESLint
npm run typecheck              # Run TypeScript type checking

# Firebase Development
npm run genkit:dev             # Start Genkit development server
npm run genkit:watch           # Start Genkit in watch mode

# Deployment
./deploy-firebase.sh          # Unix/Mac deployment
deploy-firebase.bat            # Windows deployment
```

### Firebase Emulators
For local development with Firebase emulators:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Start emulators
firebase emulators:start

# Deploy to emulators
firebase deploy --only firestore:rules,storage:rules --project demo-project
```

## 🚀 Deployment

### Firebase Hosting
1. Build the application:
```bash
npm run build
npm run export
```

2. Deploy using the script:
```bash
# Windows
deploy-firebase.bat

# Unix/Mac
./deploy-firebase.sh
```

### Manual Deployment
```bash
# Deploy Firestore rules and indexes
firebase deploy --only firestore:rules,firestore:indexes

# Deploy Storage rules
firebase deploy --only storage

# Deploy Hosting
firebase deploy --only hosting

# Deploy all services
firebase deploy
```

### Other Platforms
The application can also be deployed to:
- **Vercel**: Connect your repository and set environment variables
- **Netlify**: Similar to Vercel with environment configuration
- **AWS Amplify**: Full-stack deployment with CI/CD
- **Google Cloud Run**: Container-based deployment

## 🔒 Security

### Authentication Security
- JWT-based authentication
- Secure password hashing
- Email verification
- Session management
- Account lockout protection

### Database Security
- Firestore security rules
- User-based data isolation
- Field-level security
- Query restrictions

### Storage Security
- File access controls
- User-specific storage paths
- Public/private file separation
- Upload validation

## 📊 Monitoring & Analytics

### Built-in Analytics
- User activity tracking
- Event logging
- Performance metrics
- Error tracking

### Firebase Analytics
- Google Analytics integration
- User behavior analysis
- Conversion tracking
- Custom events

## 🔧 API Reference

### Authentication Service
```typescript
import { authService } from '@/lib/firebase/auth';

// User authentication
await authService.signUp('email', 'password', 'name');
await authService.signIn('email', 'password');
await authService.signInWithGoogle();

// Password management
await authService.resetPassword('email');
await authService.updatePassword('newPassword');

// Profile management
await authService.updateProfile({ displayName: 'New Name' });
await authService.sendVerificationEmail();
```

### Database Service
```typescript
import { createService } from '@/lib/firebase/services';

// Create custom service
const taskService = createService('tasks');

// CRUD operations
await taskService.create({ title: 'Task', userId: '123' });
const tasks = await taskService.getAll();
await taskService.update('task123', { completed: true });
await taskService.delete('task123');

// Real-time updates
taskService.subscribe((data) => {
  console.log('Real-time updates:', data);
});
```

### Storage Service
```typescript
import { storageService } from '@/lib/firebase/services';

// File operations
const url = await storageService.uploadFile(file, 'path/filename');
await storageService.deleteFile('path/filename');
const files = await storageService.listFiles();
```

## 🛠️ Customization

### Adding New Collections
1. Create a new service class extending `FirebaseService`
2. Define security rules in `firestore.rules`
3. Add indexes in `firestore.indexes.json`
4. Update the API reference

### Adding New Authentication Providers
1. Enable the provider in Firebase Console
2. Add provider configuration in `auth.ts`
3. Update the UI components
4. Test the integration

### Custom Storage Rules
1. Modify `storage.rules` for new patterns
2. Test with Firebase emulators
3. Deploy updated rules

## 🐛 Troubleshooting

### Common Issues

#### Firebase Configuration Error
```
Firebase configuration is missing or incomplete
```
- Check all environment variables in `.env.local`
- Restart the development server
- Verify Firebase project settings

#### Permission Denied
```
ERROR: permission-denied
```
- Check Firestore/Storage security rules
- Ensure user is authenticated
- Verify user has proper permissions

#### Build Errors
- Check TypeScript types
- Verify all dependencies are installed
- Check for missing environment variables

### Debug Mode
Enable debug logging:
```env
DEBUG=firebase*
```

## 📚 Documentation

- [Firebase Setup Guide](FIREBASE_SETUP.md) - Detailed setup instructions
- [Firebase Documentation](https://firebase.google.com/docs) - Official Firebase docs
- [Next.js Documentation](https://nextjs.org/docs) - Next.js framework docs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🚀 What's Next?

### Phase 1: Core Features ✅
- [x] Firebase authentication
- [x] Real-time database
- [x] Cloud storage
- [x] User management
- [x] Security rules

### Phase 2: Advanced Features
- [ ] Multi-factor authentication
- [ ] Advanced analytics
- [ ] Email notifications
- [ ] Mobile app integration
- [ ] Advanced reporting

### Phase 3: Monetization
- [ ] Subscription plans
- [ ] Payment integration
- [ ] Premium features
- [ ] Team management
- [ ] Enterprise features

---

**Built with ❤️ using Next.js, Firebase, and modern web technologies**
