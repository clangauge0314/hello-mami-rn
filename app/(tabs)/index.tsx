import ActivityWidget from '@/components/home/activity-widget';
import AttendanceWidget from '@/components/home/attendance-widget';
import ProfileHeader from '@/components/home/profile-header';
import TimeWidget from '@/components/home/time-widget';
import { useAttendance } from '@/hooks/use-attendance';
import { useAuth } from '@/hooks/use-auth';
import { useQnAActivities } from '@/hooks/use-qna-activities';
import { useQnAQuest } from '@/hooks/use-qna-quest';
import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { toast } from 'sonner-native';

export default function HomeScreen() {
  const router = useRouter();
  const { user, userDocument, signOut } = useAuth();
  const { attendance, isLoading: isAttendanceLoading, checkIn } = useAttendance(user?.uid);
  const { answeredQuestions, totalQuestions, getNextQuestion, submitAnswer } = useQnAQuest(user?.uid);
  const { activities, lastAnsweredAt, isLoading: isActivitiesLoading } = useQnAActivities(user?.uid, 10);

  const handleLoginPress = () => {
    if (user) {
      toast.promise(
        signOut(),
        {
          loading: 'ログアウト中...',
          success: (result) => {
            if (result.success) {
              return 'ログアウトしました';
            } else {
              throw new Error(result.error || 'ログアウトに失敗しました');
            }
          },
          error: (error) => {
            return error.message || 'ログアウトに失敗しました';
          },
        }
      );
    } else {
      router.push('/login');
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 mt-6">
      <View className="px-6 pt-12 pb-6">
        <ProfileHeader 
          isLoggedIn={!!user}
          username={userDocument?.username || user?.email?.split('@')[0] || 'ユーザー名'}
          points={userDocument?.points || 0}
          onLoginPress={handleLoginPress}
        />
        
        <TimeWidget />
        
        <AttendanceWidget 
          todayCheckIns={attendance?.todayCheckIns || 0}
          totalCheckIns={attendance?.totalCheckIns || 0}
          onCheckIn={checkIn}
          isLoading={isAttendanceLoading}
          getNextQuestion={getNextQuestion}
          onAnswerSubmit={submitAnswer}
          answeredCount={answeredQuestions.length}
          totalQuestions={totalQuestions}
          lastAnsweredAt={lastAnsweredAt}
        />
        
        <ActivityWidget activities={activities} isLoading={isActivitiesLoading} />
      </View>
    </ScrollView>
  );
}
