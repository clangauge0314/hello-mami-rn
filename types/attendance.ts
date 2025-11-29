import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export interface CheckInDocument {
  uid: string;
  checkedInAt: FirebaseFirestoreTypes.Timestamp;
  date: string;
}

export interface AttendanceSummary {
  uid: string;
  todayCheckIns: number;
  totalCheckIns: number;
  lastCheckInAt: FirebaseFirestoreTypes.Timestamp;
  lastCheckInDate: string;
  updatedAt: FirebaseFirestoreTypes.Timestamp;
}
