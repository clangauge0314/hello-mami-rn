import PointsEarnedModal from '@/components/home/points-earned-modal';
import QnAModal from '@/components/home/qna-modal';
import { Question } from '@/types/quest';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { toast } from 'sonner-native';

interface AttendanceWidgetProps {
  todayCheckIns: number;
  totalCheckIns: number;
  onCheckIn: () => Promise<{ success: boolean; error?: string }>;
  isLoading?: boolean;
  getNextQuestion: () => Question | null;
  onAnswerSubmit: (answer: string, questionData: Question) => Promise<{ success: boolean; error?: string }>;
  answeredCount: number;
  totalQuestions: number;
  lastAnsweredAt?: Date | null;
}

export default function AttendanceWidget({ 
  todayCheckIns,
  totalCheckIns,
  onCheckIn,
  isLoading = false,
  getNextQuestion,
  onAnswerSubmit,
  answeredCount,
  totalQuestions,
  lastAnsweredAt,
}: AttendanceWidgetProps) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);

  const formatLastAnsweredTime = (date: Date | null | undefined): string => {
    if (!date) return '未回答';
    
    // Firebase Timestamp의 toDate()는 이미 로컬 타임존을 고려한 Date 객체를 반환
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const hours24 = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();
    
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;
    
    return `${year}/${month}/${day} ${ampm} ${hours12}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const handleCheckIn = () => {
    // 다음 질문 가져오기
    const nextQuestion = getNextQuestion();
    
    if (!nextQuestion) {
      toast.error('すべての質問に答えました！新しい質問を追加するまでお待ちください。');
      return;
    }
    
    setCurrentQuestion(nextQuestion);
    setIsModalVisible(true);
  };

  const handleModalSubmit = async (answer: string, questionData: Question) => {
    if (!currentQuestion) return { success: false };
    
    // 1. 답변 저장
    const answerResult = await onAnswerSubmit(answer, questionData);
    
    if (!answerResult.success) {
      return answerResult;
    }
    
    // 2. 출석 체크
    const checkInResult = await onCheckIn();
    
    if (!checkInResult.success) {
      return checkInResult;
    }
    
    // 포인트 모달 표시
    const points = (answerResult as any).earnedPoints || 0;
    setEarnedPoints(points);
    setShowPointsModal(true);
    
    return { success: true, earnedPoints: points };
  };

  return (
    <View className="rounded-3xl overflow-hidden border border-pink-200 shadow-lg mb-6">
      <LinearGradient
        colors={['#ec4899', '#db2777', '#be185d']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="p-6"
      >
        <View className="mb-6">
          <View className="flex-row items-center justify-between mb-2">
            <View className="flex-row items-center">
              <Text className="text-3xl mr-2">✨</Text>
              <Text className="text-white text-2xl font-bold">出席チェック</Text>
            </View>
            {lastAnsweredAt && (
              <View className="bg-white/10 px-2 py-1 rounded-lg">
                <Text className="text-white/70 text-xs">
                  前回: {formatLastAnsweredTime(lastAnsweredAt)}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-pink-100 text-sm">
            1日に何度でも出席できます！
          </Text>
        </View>

        {isLoading ? (
          <View className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-6 items-center">
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        ) : (
          <View className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 mb-6">
            <View className="flex-row items-center justify-around">
              <View className="items-center">
                <Text className="text-pink-200 text-xs mb-2">今日の出席</Text>
                <View className="flex-row items-baseline">
                  <Text className="text-white text-4xl font-bold">{todayCheckIns}</Text>
                  <Text className="text-pink-200 text-lg ml-1">回</Text>
                </View>
              </View>
              <View className="w-px h-16 bg-pink-400/50" />
              <View className="items-center">
                <Text className="text-pink-200 text-xs mb-2">累計出席</Text>
                <View className="flex-row items-baseline">
                  <Text className="text-white text-4xl font-bold">{totalCheckIns}</Text>
                  <Text className="text-pink-200 text-lg ml-1">回</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        <TouchableOpacity
          onPress={handleCheckIn}
          disabled={isLoading}
          activeOpacity={0.8}
          className={`py-4 rounded-2xl items-center ${
            isLoading ? 'bg-white/20' : 'bg-white'
          }`}
        >
          <Text
            className={`font-bold text-lg ${
              isLoading ? 'text-white/50' : 'text-pink-600'
            }`}
          >
            出席する
          </Text>
        </TouchableOpacity>
      </LinearGradient>

      <QnAModal
        visible={isModalVisible}
        questionData={currentQuestion}
        onClose={() => setIsModalVisible(false)}
        onSubmit={handleModalSubmit}
        answeredCount={answeredCount}
        totalCount={totalQuestions}
      />

      <PointsEarnedModal
        visible={showPointsModal}
        points={earnedPoints}
        onClose={() => setShowPointsModal(false)}
      />
    </View>
  );
}

