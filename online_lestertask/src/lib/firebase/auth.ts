import { 
  auth, 
  db, 
  storage 
} from '../firebase';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  TwitterAuthProvider,
  sendPasswordResetEmail,
  sendEmailVerification,
  updatePassword,
  updateEmail,
  updateProfile,
  User as FirebaseUser,
  UserCredential,
  signInAnonymously,
  linkWithCredential,
  EmailAuthProvider,
  reauthenticateWithCredential,
  unlink,
  beforeAuthStateChanged,
  onIdTokenChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { userService } from './services';

export class AuthService {
  private static instance: AuthService;

  private constructor() {}

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  // Email/Password Authentication
  async signUp(email: string, password: string, displayName?: string): Promise<UserCredential> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update profile if display name provided
    if (displayName) {
      await updateProfile(user, { displayName });
    }

    // Create user profile in Firestore
    await userService.createUserProfile(user.uid, {
      email: user.email,
      displayName: displayName || user.displayName,
      photoURL: user.photoURL,
      emailVerified: user.emailVerified,
      createdAt: serverTimestamp(),
    });

    // Send email verification
    await sendEmailVerification(user);

    return userCredential;
  }

  async signIn(email: string, password: string): Promise<UserCredential> {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async signInAnonymously(): Promise<UserCredential> {
    return signInAnonymously(auth);
  }

  // Social Authentication
  async signInWithGoogle(): Promise<UserCredential> {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    return this.handleSocialSignIn(provider);
  }

  async signInWithGithub(): Promise<UserCredential> {
    const provider = new GithubAuthProvider();
    provider.addScope('user:email');
    return this.handleSocialSignIn(provider);
  }

  async signInWithTwitter(): Promise<UserCredential> {
    const provider = new TwitterAuthProvider();
    return this.handleSocialSignIn(provider);
  }

  private async handleSocialSignIn(provider: any): Promise<UserCredential> {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    // Check if user profile exists, create if not
    const userDoc = await userService.get(user.uid);
    if (!userDoc) {
      await userService.createUserProfile(user.uid, {
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        emailVerified: user.emailVerified,
        createdAt: serverTimestamp(),
      });
    } else {
      // Update last login
      await userService.update(user.uid, {
        lastLogin: serverTimestamp()
      });
    }

    return result;
  }

  // Password Management
  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email);
  }

  async updatePassword(newPassword: string): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');
    await updatePassword(user, newPassword);
  }

  async updateEmail(newEmail: string): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');
    await updateEmail(user, newEmail);
    
    // Update user profile
    await userService.update(user.uid, {
      email: newEmail,
      emailVerified: false
    });

    // Send new verification email
    await sendEmailVerification(user);
  }

  // Email Verification
  async sendVerificationEmail(): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');
    await sendEmailVerification(user);
  }

  // Profile Management
  async updateProfile(profileData: { displayName?: string; photoURL?: string }): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');
    await updateProfile(user, profileData);
    
    await userService.update(user.uid, {
      displayName: profileData.displayName,
      photoURL: profileData.photoURL
    });
  }

  // Account Management
  async reauthenticate(password: string): Promise<void> {
    const user = auth.currentUser;
    if (!user || !user.email) throw new Error('No user logged in');
    
    const credential = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, credential);
  }

  async linkAccount(email: string, password: string): Promise<UserCredential> {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');
    
    const credential = EmailAuthProvider.credential(email, password);
    return linkWithCredential(user, credential);
  }

  async unlinkAccount(providerId: string): Promise<FirebaseUser> {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');
    return unlink(user, providerId);
  }

  // User Management
  async getUserProfile(uid: string): Promise<any> {
    return userService.get(uid);
  }

  async updateUserProfile(uid: string, data: any): Promise<void> {
    await userService.update(uid, {
      ...data,
      updatedAt: serverTimestamp()
    });
  }

  async deactivateAccount(uid: string): Promise<void> {
    await userService.deactivateUser(uid);
  }

  async reactivateAccount(uid: string): Promise<void> {
    await userService.reactivateUser(uid);
  }

  async deleteUserAccount(): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');
    
    // Delete user profile from Firestore
    await userService.delete(user.uid);
    
    // Delete user from Firebase Auth
    await user.delete();
  }

  // Session Management
  async refreshUserToken(): Promise<string | null> {
    return new Promise((resolve) => {
      const unsubscribe = onIdTokenChanged(auth, (user) => {
        unsubscribe();
        resolve(user ? user.getIdToken() : null);
      });
    });
  }

  // Utility Methods
  async isEmailRegistered(email: string): Promise<boolean> {
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error('Error checking email registration:', error);
      return false;
    }
  }

  async getUserByEmail(email: string): Promise<any> {
    return userService.getUserByEmail(email);
  }

  async updateUserPreferences(uid: string, preferences: any): Promise<void> {
    await userService.updateUserPreferences(uid, preferences);
  }

  // Security Features
  async enableMultiFactorAuth(): Promise<void> {
    // This would be implemented with Firebase Multi-Factor Authentication
    // For now, it's a placeholder for future implementation
    throw new Error('Multi-factor authentication not yet implemented');
  }

  async disableMultiFactorAuth(): Promise<void> {
    // This would be implemented with Firebase Multi-Factor Authentication
    throw new Error('Multi-factor authentication not yet implemented');
  }

  // Sign Out
  async signOut(): Promise<void> {
    await auth.signOut();
  }

  // Get Current User
  getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
  }

  // Auth State Listener
  onAuthStateChanged(callback: (user: FirebaseUser | null) => void) {
    return auth.onAuthStateChanged(callback);
  }
}

// Export singleton instance
export const authService = AuthService.getInstance();
