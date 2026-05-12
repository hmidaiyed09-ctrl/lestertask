import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot,
  serverTimestamp,
  Timestamp,
  writeBatch,
  arrayUnion,
  arrayRemove,
  increment,
  DocumentData,
  QueryConstraint
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject, listAll } from 'firebase/storage';
import { db, storage } from '../firebase';
import { adminDb } from './admin';

// Generic CRUD operations
export class FirebaseService {
  protected collectionName: string; // Changed from private to protected

  constructor(collectionName: string) {
    this.collectionName = collectionName;
  }

  // Create document
  async create(data: any, customId?: string) {
    const docRef = customId 
      ? doc(db, this.collectionName, customId)
      : doc(db, this.collectionName);
    
    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return { id: docRef.id, ...data };
  }

  // Read document
  async get(id: string) {
    const docRef = doc(db, this.collectionName, id);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  }

  // Read all documents with optional query constraints
  async getAll(constraints: QueryConstraint[] = []) {
    const collectionRef = collection(db, this.collectionName);
    const q = query(collectionRef, ...constraints);
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }

  // Update document
  async update(id: string, data: any) {
    const docRef = doc(db, this.collectionName, id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
    return { id, ...data };
  }

  // Delete document
  async delete(id: string) {
    const docRef = doc(db, this.collectionName, id);
    await deleteDoc(docRef);
    return id;
  }

  // Real-time listener
  subscribe(callback: (data: any[]) => void, constraints: QueryConstraint[] = []) {
    const collectionRef = collection(db, this.collectionName);
    const q = query(collectionRef, ...constraints);
    
    return onSnapshot(q, (querySnapshot) => {
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(data);
    });
  }

  // Batch operations
  async batchUpdate(updates: { id: string; data: any }[]) {
    const batch = writeBatch(db);
    
    updates.forEach(({ id, data }) => {
      const docRef = doc(db, this.collectionName, id);
      batch.update(docRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
    });
    
    await batch.commit();
    return updates;
  }

  // Query with multiple conditions
  async queryByField(field: string, operator: any, value: any, additionalConstraints: QueryConstraint[] = []) {
    const constraints = [where(field, operator, value), ...additionalConstraints];
    return this.getAll(constraints);
  }

  // Array operations
  async addToArray(id: string, field: string, value: any) {
    const docRef = doc(db, this.collectionName, id);
    await updateDoc(docRef, {
      [field]: arrayUnion(value),
      updatedAt: serverTimestamp()
    });
  }

  async removeFromArray(id: string, field: string, value: any) {
    const docRef = doc(db, this.collectionName, id);
    await updateDoc(docRef, {
      [field]: arrayRemove(value),
      updatedAt: serverTimestamp()
    });
  }

  // Numeric operations
  async incrementField(id: string, field: string, amount: number = 1) {
    const docRef = doc(db, this.collectionName, id);
    await updateDoc(docRef, {
      [field]: increment(amount),
      updatedAt: serverTimestamp()
    });
  }
}

// File storage service
export class StorageService {
  private storagePath: string;

  constructor(storagePath: string) {
    this.storagePath = storagePath;
  }

  async uploadFile(file: File, fileName?: string) {
    const storageRef = ref(storage, `${this.storagePath}/${fileName || file.name}`);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
  }

  async deleteFile(fileName: string) {
    const storageRef = ref(storage, `${this.storagePath}/${fileName}`);
    await deleteObject(storageRef);
  }

  async listFiles() {
    const storageRef = ref(storage, this.storagePath);
    const result = await listAll(storageRef);
    const fileUrls = await Promise.all(
      result.items.map(item => getDownloadURL(item))
    );
    return fileUrls;
  }
}

// User management service
export class UserService extends FirebaseService {
  constructor() {
    super('users');
  }

  async createUserProfile(uid: string, userData: any) {
    return this.create({
      uid,
      ...userData,
      emailVerified: false,
      isActive: true,
      lastLogin: serverTimestamp(),
      preferences: {
        theme: 'light',
        notifications: true,
        language: 'en'
      }
    }, uid);
  }

  async updateUserPreferences(uid: string, preferences: any) {
    return this.update(uid, { preferences });
  }

  async getUserByEmail(email: string) {
    const results = await this.queryByField('email', '==', email);
    return results[0] || null;
  }

  async deactivateUser(uid: string) {
    return this.update(uid, { isActive: false, deactivatedAt: serverTimestamp() });
  }

  async reactivateUser(uid: string) {
    return this.update(uid, { isActive: true, reactivatedAt: serverTimestamp() });
  }
}

// Analytics service
export class AnalyticsService extends FirebaseService {
  constructor() {
    super('analytics');
  }

  async trackEvent(event: string, data: any, userId?: string) {
    return this.create({
      event,
      data,
      userId,
      timestamp: serverTimestamp()
    });
  }

  async getUserActivity(userId: string, timeRange: { start: Timestamp; end: Timestamp }) {
    return this.getAll([
      where('userId', '==', userId),
      where('timestamp', '>=', timeRange.start),
      where('timestamp', '<=', timeRange.end),
      orderBy('timestamp', 'desc')
    ]);
  }
}

// Export service instances
export const userService = new UserService();
export const analyticsService = new AnalyticsService();
export const storageService = new StorageService('uploads');

// Availability Service with user isolation
export class AvailabilityService extends FirebaseService {
  constructor() {
    super('availability');
  }

  // Create schedule with user isolation
  async createSchedule(userId: string, scheduleData: any) {
    const data = {
      ...scheduleData,
      userId,
      isDefault: scheduleData.isDefault || false,
      isActive: true,
      timeBlocks: scheduleData.timeBlocks || [],
    };
    return this.create(data);
  }

  // Get all schedules for a user
  async getUserSchedules(userId: string) {
    return this.queryByField('userId', '==', userId, [
      orderBy('isDefault', 'desc'),
      orderBy('updatedAt', 'desc')
    ]);
  }

  // Get user's default schedule
  async getDefaultSchedule(userId: string) {
    const schedules = await this.queryByField('userId', '==', userId, [
      where('isDefault', '==', true),
      where('isActive', '==', true),
      limit(1)
    ]);
    return schedules[0] || null;
  }

  // Get active schedule for user
  async getActiveSchedule(userId: string) {
    const schedules = await this.queryByField('userId', '==', userId, [
      where('isActive', '==', true),
      orderBy('updatedAt', 'desc'),
      limit(1)
    ]);
    return schedules[0] || null;
  }

  // Update schedule (with user validation)
  async updateSchedule(scheduleId: string, userId: string, updateData: any) {
    const schedule = await this.get(scheduleId);
    if (!schedule || (schedule as any).userId !== userId) {
      throw new Error('Unauthorized: Cannot update schedule from different user');
    }
    return this.update(scheduleId, updateData);
  }

  // Delete schedule (with user validation)
  async deleteSchedule(scheduleId: string, userId: string) {
    const schedule = await this.get(scheduleId);
    if (!schedule || (schedule as any).userId !== userId) {
      throw new Error('Unauthorized: Cannot delete schedule from different user');
    }
    return this.delete(scheduleId);
  }

  // Set schedule as default (deactivate others)
  async setDefaultSchedule(scheduleId: string, userId: string) {
    const schedule = await this.get(scheduleId);
    if (!schedule || (schedule as any).userId !== userId) {
      throw new Error('Unauthorized: Cannot modify schedule from different user');
    }

    // Use batch to update multiple documents atomically
    const batch = writeBatch(db);
    
    // First, set all user schedules as non-default
    const userSchedules = await this.getUserSchedules(userId);
    userSchedules.forEach(s => {
      if (s.id !== scheduleId) {
        const docRef = doc(db, this.collectionName, s.id);
        batch.update(docRef, { isDefault: false, updatedAt: serverTimestamp() });
      }
    });
    
    // Then set the target schedule as default
    const targetDocRef = doc(db, this.collectionName, scheduleId);
    batch.update(targetDocRef, { 
      isDefault: true, 
      isActive: true, 
      updatedAt: serverTimestamp() 
    });
    
    await batch.commit();
    return scheduleId;
  }

  // Add time block to schedule
  async addTimeBlock(scheduleId: string, userId: string, timeBlock: any) {
    const schedule = await this.get(scheduleId);
    if (!schedule || (schedule as any).userId !== userId) {
      throw new Error('Unauthorized: Cannot modify schedule from different user');
    }
    
    const timeBlockWithId = {
      ...timeBlock,
      id: doc(collection(db, 'temp')).id // Generate unique ID
    };
    
    return this.addToArray(scheduleId, 'timeBlocks', timeBlockWithId);
  }

  // Remove time block from schedule
  async removeTimeBlock(scheduleId: string, userId: string, timeBlock: any) {
    const schedule = await this.get(scheduleId);
    if (!schedule || (schedule as any).userId !== userId) {
      throw new Error('Unauthorized: Cannot modify schedule from different user');
    }
    return this.removeFromArray(scheduleId, 'timeBlocks', timeBlock);
  }

  // Update preferences for user
  async updateUserPreferences(userId: string, preferences: any) {
    const docRef = doc(db, 'users', userId);
    await updateDoc(docRef, {
      availabilityPreferences: preferences,
      updatedAt: serverTimestamp()
    });
    return preferences;
  }

  // Get user preferences
  async getUserPreferences(userId: string) {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return data.availabilityPreferences || null;
    }
    return null;
  }

  // Subscribe to user's schedules with real-time updates
  subscribeToUserSchedules(userId: string, callback: (schedules: any[]) => void) {
    return this.subscribe(callback, [
      where('userId', '==', userId),
      orderBy('isDefault', 'desc'),
      orderBy('updatedAt', 'desc')
    ]);
  }

  // Detect conflicts in schedule
  async detectConflicts(userId: string, timeBlocks: any[]) {
    // This will be enhanced in Phase 2 with AI-powered conflict detection
    const conflicts: any[] = [];
    
    // Basic overlap detection
    for (let i = 0; i < timeBlocks.length; i++) {
      for (let j = i + 1; j < timeBlocks.length; j++) {
        const block1 = timeBlocks[i];
        const block2 = timeBlocks[j];
        
        if (block1.dayOfWeek === block2.dayOfWeek) {
          const start1 = this.timeToMinutes(block1.startTime);
          const end1 = this.timeToMinutes(block1.endTime);
          const start2 = this.timeToMinutes(block2.startTime);
          const end2 = this.timeToMinutes(block2.endTime);
          
          if ((start1 < end2 && end1 > start2)) {
            conflicts.push({
              id: `conflict_${Date.now()}_${i}_${j}`,
              type: 'overlap',
              severity: 'medium',
              description: `Time overlap detected between "${block1.label}" and "${block2.label}" on ${block1.dayOfWeek}`,
              conflictingBlocks: [block1, block2],
              autoResolvable: false
            });
          }
        }
      }
    }
    
    return conflicts;
  }

  // Helper method to convert time string to minutes
  private timeToMinutes(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }

  // Calculate availability statistics
  async calculateStats(userId: string, scheduleId?: string) {
    const schedule = scheduleId 
      ? await this.get(scheduleId)
      : await this.getActiveSchedule(userId);
    
    if (!schedule || (schedule as any).userId !== userId) {
      return null;
    }

    const timeBlocks = (schedule as any).timeBlocks || [];
    const stats = {
      totalHours: 0,
      categoryBreakdown: {
        entertainment: 0,
        self_development: 0,
        project_tasks: 0,
        others: 0
      },
      busyDays: [] as any[], // Fix type
      freeSlots: [] as any[],
      conflicts: await this.detectConflicts(userId, timeBlocks)
    };

    // Calculate total hours and category breakdown
    timeBlocks.forEach((block: any) => {
      const start = this.timeToMinutes(block.startTime);
      const end = this.timeToMinutes(block.endTime);
      const duration = (end - start) / 60; // convert to hours
      
      stats.totalHours += duration;
      if (stats.categoryBreakdown[block.activityType as keyof typeof stats.categoryBreakdown] !== undefined) {
        stats.categoryBreakdown[block.activityType as keyof typeof stats.categoryBreakdown] += duration;
      } else {
        stats.categoryBreakdown.others += duration;
      }
    });

    // Find busy days
    const dayActivity = new Map<string, number>();
    timeBlocks.forEach((block: any) => {
      const current = dayActivity.get(block.dayOfWeek) || 0;
      const start = this.timeToMinutes(block.startTime);
      const end = this.timeToMinutes(block.endTime);
      dayActivity.set(block.dayOfWeek, current + (end - start) / 60);
    });

    dayActivity.forEach((hours, day) => {
      if (hours > 4) { // Consider busy if more than 4 hours scheduled
        stats.busyDays.push(day);
      }
    });

    return stats;
  }
}

export const availabilityService = new AvailabilityService();

// Export for custom services
export const createService = (collectionName: string) => new FirebaseService(collectionName);
export const createStorageService = (path: string) => new StorageService(path);
