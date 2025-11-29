import { firestore } from '@/config/firebase';
import { QnACompletion } from '@/types/quest';
import { useEffect, useRef, useState } from 'react';

export interface DailyQnARecord {
  id: string;
  question: string;
  answer: string;
  earnedPoints: number;
  completedAt: Date;
  questionCategory: string;
}

export interface DailyData {
  checkInCount: number;
  qnaRecords: DailyQnARecord[];
}

// 캐시 저장소
const dataCache = new Map<string, DailyData>();
const CACHE_EXPIRY = 5 * 60 * 1000; // 5분
const cacheTimestamps = new Map<string, number>();

export const useCalendarData = (uid: string | undefined, selectedDate: string) => {
  const [dailyData, setDailyData] = useState<DailyData>({
    checkInCount: 0,
    qnaRecords: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!uid || !selectedDate) {
      setDailyData({ checkInCount: 0, qnaRecords: [] });
      setIsLoading(false);
      return;
    }

    // 이전 요청 취소
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const cacheKey = `${uid}_${selectedDate}`;
    
    // 캐시 확인
    const cachedData = dataCache.get(cacheKey);
    const cacheTime = cacheTimestamps.get(cacheKey);
    const now = Date.now();
    
    if (cachedData && cacheTime && (now - cacheTime) < CACHE_EXPIRY) {
      // 캐시된 데이터 사용
      setDailyData(cachedData);
      setIsLoading(false);
      return;
    }

    const loadDailyData = async () => {
      setIsLoading(true);
      
      try {
        // 병렬로 두 쿼리 실행
        const [checkInsSnapshot, qnaSnapshot] = await Promise.all([
          firestore()
            .collection('attendance')
            .doc(uid)
            .collection('checkins')
            .where('date', '==', selectedDate)
            .get(),
          firestore()
            .collection('qna')
            .doc(uid)
            .collection('answers')
            .where('date', '==', selectedDate)
            .get(),
        ]);

        const qnaRecords: DailyQnARecord[] = qnaSnapshot.docs
          .map(doc => {
            const data = doc.data() as QnACompletion;
            return {
              id: doc.id,
              question: data.question,
              answer: data.answer,
              earnedPoints: data.earnedPoints || 0,
              completedAt: data.completedAt?.toDate() || new Date(),
              questionCategory: data.questionCategory || '',
            };
          })
          .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());

        const newData: DailyData = {
          checkInCount: checkInsSnapshot.size,
          qnaRecords,
        };

        // 캐시에 저장
        dataCache.set(cacheKey, newData);
        cacheTimestamps.set(cacheKey, Date.now());

        setDailyData(newData);
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error('Error loading daily data:', error);
          setDailyData({ checkInCount: 0, qnaRecords: [] });
        }
      } finally {
        if (!abortControllerRef.current?.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadDailyData();

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [uid, selectedDate]);

  return {
    dailyData,
    isLoading,
  };
};

// 캐시 초기화 함수 (필요시 사용)
export const clearCalendarCache = () => {
  dataCache.clear();
  cacheTimestamps.clear();
};

