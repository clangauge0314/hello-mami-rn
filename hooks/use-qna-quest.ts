import { firestore } from '@/config/firebase';
import { QnACompletion, Question } from '@/types/quest';
import { allQuestions } from '@/utils/question-loader';
import { useEffect, useState } from 'react';

export const useQnAQuest = (uid: string | undefined) => {
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!uid) return;
    
    loadAnsweredQuestions();
  }, [uid]);

  const loadAnsweredQuestions = async () => {
    if (!uid) return;

    try {
      // 이미 답변한 질문의 uniqueId 목록 가져오기
      const qnaSnapshot = await firestore()
        .collection('qna')
        .doc(uid)
        .collection('answers')
        .get();
      
      const answered = qnaSnapshot.docs.map(doc => {
        const data = doc.data() as QnACompletion;
        return data.questionUniqueId;
      });
      
      setAnsweredQuestionIds(answered);
    } catch (error) {
      console.error('Error loading answered questions:', error);
    }
  };

  const getNextQuestion = (): Question | null => {
    // 아직 답변하지 않은 질문 중 랜덤 선택
    const unansweredQuestions = allQuestions.filter(
      q => !answeredQuestionIds.includes(q.uniqueId)
    );

    if (unansweredQuestions.length === 0) {
      return null; // 모든 질문을 답변했음
    }

    // 답변하지 않은 질문 중 랜덤 선택
    const randomIndex = Math.floor(Math.random() * unansweredQuestions.length);
    return unansweredQuestions[randomIndex];
  };

  const submitAnswer = async (answer: string, questionData: Question) => {
    if (!uid || !answer.trim()) {
      return { success: false, error: '答えを入力してください' };
    }

    // 중복 체크
    if (answeredQuestionIds.includes(questionData.uniqueId)) {
      return { success: false, error: 'この質問にはすでに答えています' };
    }

    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      
      // 랜덤 포인트 생성 (1~10)
      const earnedPoints = Math.floor(Math.random() * 10) + 1;
      
      // UTC+9 기준으로 문서 ID 생성
      const kstOffset = 9 * 60 * 60 * 1000;
      const kstTime = new Date(now.getTime() + kstOffset);
      
      const year = kstTime.getUTCFullYear();
      const month = String(kstTime.getUTCMonth() + 1).padStart(2, '0');
      const day = String(kstTime.getUTCDate()).padStart(2, '0');
      const hours = String(kstTime.getUTCHours()).padStart(2, '0');
      const minutes = String(kstTime.getUTCMinutes()).padStart(2, '0');
      const seconds = String(kstTime.getUTCSeconds()).padStart(2, '0');
      
      const completionId = `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;

      // QnA 답변 저장
      const qnaRef = firestore()
        .collection('qna')
        .doc(uid)
        .collection('answers')
        .doc(completionId);
      
      const qnaData: Omit<QnACompletion, 'completedAt'> & { completedAt: any } = {
        uid,
        questionId: questionData.id,
        questionCategory: questionData.category,
        questionUniqueId: questionData.uniqueId,
        question: questionData.question,
        questionType: questionData.type,
        earnedPoints,
        answer: answer.trim(),
        date: today,
        completedAt: firestore.FieldValue.serverTimestamp(),
      };
      
      await qnaRef.set(qnaData);

      // 유저 포인트 업데이트
      const userRef = firestore().collection('users').doc(uid);
      await userRef.update({
        points: firestore.FieldValue.increment(earnedPoints),
        totalPointsEarned: firestore.FieldValue.increment(earnedPoints),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      // 답변한 질문 목록 업데이트
      setAnsweredQuestionIds(prev => [...prev, questionData.uniqueId]);

      return { success: true, earnedPoints };
    } catch (error: any) {
      console.error('Error submitting answer:', error);
      return { success: false, error: error.message };
    }
  };

  return {
    answeredQuestions: answeredQuestionIds,
    totalQuestions: allQuestions.length,
    isLoading,
    getNextQuestion,
    submitAnswer,
  };
};

