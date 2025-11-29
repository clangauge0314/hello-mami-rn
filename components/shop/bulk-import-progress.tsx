import { Text, View } from 'react-native';

interface BulkImportProgressProps {
  current: number;
  total: number;
}

export default function BulkImportProgress({
  current,
  total,
}: BulkImportProgressProps) {
  return (
    <View className="mb-6 bg-pink-50 rounded-3xl p-4 border border-pink-200">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-gray-700 text-sm font-semibold">登録中...</Text>
        <Text className="text-pink-600 text-sm font-bold">
          {current} / {total}
        </Text>
      </View>
      <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <View
          className="h-full bg-pink-600 rounded-full"
          style={{
            width: `${total > 0 ? (current / total) * 100 : 0}%`,
          }}
        />
      </View>
    </View>
  );
}

