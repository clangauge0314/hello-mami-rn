import { firestore } from '@/config/firebase';
import { AttendanceSummary, CheckInDocument } from '@/types/attendance';
import { useEffect, useState } from 'react';

export const useAttendance = (uid: string | undefined) => {
  const [attendance, setAttendance] = useState<AttendanceSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setAttendance(null);
      setIsLoading(false);
      return;
    }

    const unsubscribe = firestore()
      .collection('attendance')
      .doc(uid)
      .onSnapshot(
        (doc) => {
          if (doc.exists) {
            setAttendance(doc.data() as AttendanceSummary);
          } else {
            setAttendance(null);
          }
          setIsLoading(false);
        },
        (error) => {
          console.error('Error fetching attendance:', error);
          setAttendance(null);
          setIsLoading(false);
        }
      );

    return unsubscribe;
  }, [uid]);

  const checkIn = async () => {
    if (!uid) {
      return { success: false, error: 'ユーザーがログインしていません' };
    }

    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      
      // UTC+9 (한국/일본 시간) 기준으로 년월일시분초 형식 생성
      const kstOffset = 9 * 60 * 60 * 1000;
      const kstTime = new Date(now.getTime() + kstOffset);
      
      const year = kstTime.getUTCFullYear();
      const month = String(kstTime.getUTCMonth() + 1).padStart(2, '0');
      const day = String(kstTime.getUTCDate()).padStart(2, '0');
      const hours = String(kstTime.getUTCHours()).padStart(2, '0');
      const minutes = String(kstTime.getUTCMinutes()).padStart(2, '0');
      const seconds = String(kstTime.getUTCSeconds()).padStart(2, '0');
      
      const checkInTimestamp = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
      
      const attendanceRef = firestore().collection('attendance').doc(uid);
      const checkInRef = attendanceRef.collection('checkins').doc(checkInTimestamp);
      
      // 1. 개별 체크인 문서 생성
      const checkInData: Omit<CheckInDocument, 'checkedInAt'> & { checkedInAt: any } = {
        uid: uid,
        date: today,
        checkedInAt: firestore.FieldValue.serverTimestamp(),
      };
      
      await checkInRef.set(checkInData);
      
      // 2. 통계 요약 업데이트
      const attendanceDoc = await attendanceRef.get();
      
      if (!attendanceDoc.exists) {
        // 첫 출석 - 요약 문서 생성
        const summaryData: Omit<AttendanceSummary, 'lastCheckInAt' | 'updatedAt'> & {
          lastCheckInAt: any;
          updatedAt: any;
        } = {
          uid: uid,
          todayCheckIns: 1,
          totalCheckIns: 1,
          lastCheckInDate: today,
          lastCheckInAt: firestore.FieldValue.serverTimestamp(),
          updatedAt: firestore.FieldValue.serverTimestamp(),
        };
        await attendanceRef.set(summaryData);
      } else {
        const data = attendanceDoc.data();
        
        if (!data || !data.lastCheckInDate) {
          // 데이터가 잘못된 경우 - 새로 생성
          const summaryData: Omit<AttendanceSummary, 'lastCheckInAt' | 'updatedAt'> & {
            lastCheckInAt: any;
            updatedAt: any;
          } = {
            uid: uid,
            todayCheckIns: 1,
            totalCheckIns: 1,
            lastCheckInDate: today,
            lastCheckInAt: firestore.FieldValue.serverTimestamp(),
            updatedAt: firestore.FieldValue.serverTimestamp(),
          };
          await attendanceRef.set(summaryData);
        } else {
          const isToday = data.lastCheckInDate === today;

          if (isToday) {
            // 오늘 이미 출석한 경우 - 카운트 증가
            await attendanceRef.update({
              todayCheckIns: firestore.FieldValue.increment(1),
              totalCheckIns: firestore.FieldValue.increment(1),
              lastCheckInAt: firestore.FieldValue.serverTimestamp(),
              updatedAt: firestore.FieldValue.serverTimestamp(),
            });
          } else {
            // 새로운 날짜 - 오늘 카운트 초기화
            await attendanceRef.update({
              todayCheckIns: 1,
              totalCheckIns: firestore.FieldValue.increment(1),
              lastCheckInDate: today,
              lastCheckInAt: firestore.FieldValue.serverTimestamp(),
              updatedAt: firestore.FieldValue.serverTimestamp(),
            });
          }
        }
      }

      return { success: true };
    } catch (error: any) {
      console.error('Error checking in:', error);
      return { success: false, error: error.message };
    }
  };

  return {
    attendance,
    isLoading,
    checkIn,
  };
};

