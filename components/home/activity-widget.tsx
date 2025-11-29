import { QnAActivity } from '@/hooks/use-qna-activities';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';

interface ActivityWidgetProps {
  activities: QnAActivity[];
  isLoading: boolean;
}

const formatRelativeTime = (date: Date): string => {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'たった今';
  if (diffMins < 60) return `${diffMins}分前`;
  if (diffHours < 24) return `${diffHours}時間前`;
  if (diffDays < 7) return `${diffDays}日前`;
  
  return date.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' });
};

const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export default function ActivityWidget({ activities, isLoading }: ActivityWidgetProps) {
  return (
    <View>
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-xl font-bold text-gray-800">最近のアクティビティ</Text>
      </View>
      <View className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <View className="py-12 items-center">
            <ActivityIndicator size="large" color="#db2777" />
          </View>
        ) : activities.length > 0 ? (
          <ScrollView 
            style={{ height: 300 }}
            contentContainerStyle={{ paddingHorizontal: 24 }}
            showsVerticalScrollIndicator={true}
            nestedScrollEnabled={true}
          >
            {activities.map((activity, index) => (
              <View 
                key={activity.id}
                className={`flex-row items-center py-3 ${
                  index < activities.length - 1 ? 'border-b border-gray-50' : ''
                } ${index === 0 ? 'pt-6' : ''} ${index === activities.length - 1 ? 'pb-6' : ''}`}
              >
                <View className="w-10 h-10 bg-purple-50 rounded-full items-center justify-center mr-3">
                  <Text className="text-lg">💭</Text>
                </View>
                <View className="flex-1 mr-3">
                  <Text className="text-sm font-semibold text-gray-800 mb-1">
                    {truncateText(activity.question, 30)}
                  </Text>
                  <Text className="text-xs text-gray-400">
                    {formatRelativeTime(activity.completedAt)}
                  </Text>
                </View>
                <View className="bg-amber-50 px-3 py-1 rounded-full">
                  <Text className="text-amber-600 font-bold text-xs">
                    +{activity.earnedPoints}pt
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>
        ) : (
          <View className="py-12 items-center px-6">
            <View className="w-16 h-16 bg-gray-50 rounded-full items-center justify-center mb-3">
              <Text className="text-3xl">📋</Text>
            </View>
            <Text className="text-gray-400 text-sm">まだアクティビティがありません</Text>
            <Text className="text-gray-300 text-xs mt-1">出席して質問に答えましょう！</Text>
          </View>
        )}
      </View>
    </View>
  );
}

