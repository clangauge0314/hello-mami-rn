import { firestore } from '@/config/firebase';
import { useEffect, useState } from 'react';

interface DateMark {
  count: number;
  marked?: boolean;
  dotColor?: string;
}

export const useCalendarMarks = (uid: string | undefined, year: number, month: number) => {
  const [dateMarks, setDateMarks] = useState<{ [key: string]: DateMark }>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setDateMarks({});
      setIsLoading(false);
      return;
    }

    const loadMonthData = async () => {
      setIsLoading(true);
      try {
        // 해당 월의 시작일과 종료일 계산
        const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
        const lastDay = new Date(year, month, 0).getDate();
        const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;

        // 해당 월의 모든 Q&A 기록 가져오기
        const snapshot = await firestore()
          .collection('qna')
          .doc(uid)
          .collection('answers')
          .where('date', '>=', startDate)
          .where('date', '<=', endDate)
          .get();

        // 날짜별로 개수 집계
        const marks: { [key: string]: DateMark } = {};
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          const date = data.date;
          if (!marks[date]) {
            marks[date] = { count: 0, marked: true, dotColor: '#db2777' };
          }
          marks[date].count++;
        });

        setDateMarks(marks);
      } catch (error) {
        console.error('Error loading month data:', error);
        setDateMarks({});
      } finally {
        setIsLoading(false);
      }
    };

    loadMonthData();
  }, [uid, year, month]);

  return {
    dateMarks,
    isLoading,
  };
};




