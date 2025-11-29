import { DailyData } from '@/hooks/use-calendar-data';
import { Text, View } from 'react-native';
import QuestionItem from './question-item';

interface DateDetailsProps {
  selectedDate: string;
  dailyData: DailyData;
  isLoading: boolean;
}

export default function DateDetails({ 
  selectedDate, 
  dailyData, 
  isLoading 
}: DateDetailsProps) {
  const formatSelectedDate = (dateString: string): string => {
    const [year, month, day] = dateString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const weekday = ['日', '月', '火', '水', '木', '金', '土'][date.getDay()];
    return `${year}年${parseInt(month)}月${parseInt(day)}日 (${weekday})`;
  };

  if (isLoading) {
    return (
      <View>
        {/* Skeleton Loading */}
        <View className="bg-gray-50 rounded-2xl p-5 mb-5">
          <View className="bg-gray-200 h-5 w-40 rounded-lg mb-4" />
          <View className="flex-row items-center gap-3">
            <View className="flex-1 bg-white rounded-xl p-4 border border-gray-200">
              <View className="bg-gray-200 h-3 w-16 rounded mb-2" />
              <View className="bg-gray-200 h-6 w-12 rounded" />
            </View>
            <View className="flex-1 bg-white rounded-xl p-4 border border-gray-200">
              <View className="bg-gray-200 h-3 w-16 rounded mb-2" />
              <View className="bg-gray-200 h-6 w-12 rounded" />
            </View>
          </View>
        </View>
        <View className="bg-white rounded-2xl border border-gray-200 p-4 mb-3">
          <View className="bg-gray-200 h-4 w-3/4 rounded mb-2" />
          <View className="bg-gray-200 h-3 w-1/2 rounded" />
        </View>
      </View>
    );
  }

  const hasData = dailyData.checkInCount > 0 || dailyData.qnaRecords.length > 0;

  return (
    <View>
      {/* 선택된 날짜 헤더 */}
      <View className="bg-pink-600 rounded-2xl p-5 mb-5">
        <Text className="text-white text-base font-medium mb-4">
          {formatSelectedDate(selectedDate)}
        </Text>
        <View className="flex-row items-center gap-3">
          <View className="flex-1 bg-white rounded-xl p-4">
            <Text className="text-gray-500 text-xs font-medium mb-1">出席回数</Text>
            <Text className="text-pink-600 text-3xl font-bold">
              {dailyData.checkInCount}
            </Text>
          </View>
          <View className="flex-1 bg-white rounded-xl p-4">
            <Text className="text-gray-500 text-xs font-medium mb-1">質問回答</Text>
            <Text className="text-pink-600 text-3xl font-bold">
              {dailyData.qnaRecords.length}
            </Text>
          </View>
        </View>
      </View>

      {/* 질문 목록 */}
      {hasData ? (
        <View>
          {dailyData.qnaRecords.length > 0 && (
            <View>
              <View className="flex-row items-center mb-3">
                <View className="flex-1 h-px bg-gray-200" />
                <Text className="text-gray-400 text-xs font-medium px-3">
                  質問 {dailyData.qnaRecords.length}件
                </Text>
                <View className="flex-1 h-px bg-gray-200" />
              </View>
              {dailyData.qnaRecords.map((record, index) => (
                <QuestionItem
                  key={record.id}
                  question={record.question}
                  answer={record.answer}
                  earnedPoints={record.earnedPoints}
                  completedAt={record.completedAt}
                  index={index}
                />
              ))}
            </View>
          )}
        </View>
      ) : (
        <View className="bg-white rounded-2xl p-10 items-center border border-gray-200">
          <View className="w-14 h-14 bg-gray-100 rounded-full items-center justify-center mb-4">
            <Text className="text-3xl">📅</Text>
          </View>
          <Text className="text-gray-700 font-semibold text-base mb-1">
            記録がありません
          </Text>
          <Text className="text-gray-400 text-sm text-center">
            出席して質問に答えると{'\n'}ここに記録が表示されます
          </Text>
        </View>
      )}
    </View>
  );
}

