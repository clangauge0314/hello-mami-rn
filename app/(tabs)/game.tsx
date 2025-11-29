import { Text, View } from 'react-native';

export default function GameScreen() {
  return (
    <View className="flex-1 justify-center items-center bg-white">
      <Text className="text-4xl font-bold text-pink-600 mb-4">ゲーム</Text>
      <Text className="text-gray-600">楽しい時間を過ごしましょう</Text>
    </View>
  );
}

