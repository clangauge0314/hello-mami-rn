import { LinearGradient } from 'expo-linear-gradient';
import { Coins } from 'lucide-react-native';
import { Text, View } from 'react-native';

interface PointsCardProps {
  points: number;
  totalPointsEarned: number;
}

export default function PointsCard({ points, totalPointsEarned }: PointsCardProps) {
  return (
    <View className="bg-white rounded-3xl p-6 mb-6 border border-gray-100 shadow-sm overflow-hidden">
      <LinearGradient
        colors={['#fef3f2', '#fce7f3']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        className="absolute inset-0"
      />
      <View className="relative">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-xl font-bold text-gray-800">ポイント</Text>
          <View className="bg-pink-100 px-4 py-2 rounded-full flex-row items-center">
            <Coins color="#db2777" size={20} strokeWidth={2.5} />
            <Text className="text-lg font-bold text-pink-600 ml-2">
              {points.toLocaleString()}P
            </Text>
          </View>
        </View>

        <View className="bg-white/60 rounded-2xl p-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-600 text-sm">保有ポイント</Text>
            <Text className="text-2xl font-bold text-pink-600">
              {points.toLocaleString()}P
            </Text>
          </View>
          <View className="h-px bg-gray-200 my-3" />
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-600 text-sm">総獲得ポイント</Text>
            <Text className="text-lg font-semibold text-gray-700">
              {totalPointsEarned.toLocaleString()}P
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

