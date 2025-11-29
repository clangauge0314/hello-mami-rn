import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface UserDocument {
  uid: string;
  email: string;
  username: string;
  displayName?: string;
  bio?: string;
  points: number;
  totalPointsEarned: number;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: FirebaseFirestoreTypes.Timestamp;
  updatedAt: FirebaseFirestoreTypes.Timestamp;
  lastLoginAt: FirebaseFirestoreTypes.Timestamp;
  birthDate?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  locale: string;
  loginCount: number;
  activityCount: number;
}

