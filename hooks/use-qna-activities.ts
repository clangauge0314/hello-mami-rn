import { firestore } from '@/config/firebase';
import { QnACompletion } from '@/types/quest';
import { useEffect, useState } from 'react';

export interface QnAActivity {
  id: string;
  question: string;
  answer: string;
  earnedPoints: number;
  completedAt: Date;
}

export const useQnAActivities = (uid: string | undefined, limit: number = 10) => {
  const [activities, setActivities] = useState<QnAActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastAnsweredAt, setLastAnsweredAt] = useState<Date | null>(null);

  useEffect(() => {
    if (!uid) {
      setActivities([]);
      setLastAnsweredAt(null);
      setIsLoading(false);
      return;
    }

    const unsubscribe = firestore()
      .collection('qna')
      .doc(uid)
      .collection('answers')
      .orderBy('completedAt', 'desc')
      .limit(limit)
      .onSnapshot(
        (snapshot) => {
          const activityList: QnAActivity[] = snapshot.docs.map(doc => {
            const data = doc.data() as QnACompletion;
            // Firestore Timestamp를 Date로 변환 (서버 시간 사용)
            return {
              id: doc.id,
              question: data.question,
              answer: data.answer,
              earnedPoints: data.earnedPoints || 0,
              completedAt: data.completedAt?.toDate() || new Date(),
            };
          });
          
          setActivities(activityList);
          
          // 가장 최근 답변 시간 설정 (Firestore 서버 시간)
          if (activityList.length > 0) {
            setLastAnsweredAt(activityList[0].completedAt);
          } else {
            setLastAnsweredAt(null);
          }
          
          setIsLoading(false);
        },
        (error) => {
          console.error('Error fetching QnA activities:', error);
          setActivities([]);
          setLastAnsweredAt(null);
          setIsLoading(false);
        }
      );

    return unsubscribe;
  }, [uid, limit]);

  return {
    activities,
    lastAnsweredAt,
    isLoading,
  };
};

