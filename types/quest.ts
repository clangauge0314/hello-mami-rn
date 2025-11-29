import { FirebaseFirestoreTypes } from '@react-native-firebase/firestore';

export type QuestType = 1 | 2 | 3;

export interface Question {
  id: number;
  type: QuestType;
  question: string;
  category: string;
  uniqueId: string;
}

export interface QnACompletion {
  uid: string;
  questionId: number;
  questionCategory: string;
  questionUniqueId: string;
  question: string;
  answer: string;
  questionType: QuestType;
  earnedPoints: number;
  partnerId?: string;
  completedAt: FirebaseFirestoreTypes.Timestamp;
  date: string;
}

export interface DailyQuestCompletion {
  uid: string;
  date: string;
  questType: QuestType;
  questionId?: number;
  completedAt: FirebaseFirestoreTypes.Timestamp;
}
