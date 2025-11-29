import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'expo-router';
import { ChevronRight, User } from 'lucide-react-native';
import { Text, TouchableOpacity, View } from 'react-native';

export default function ProfileSection() {
  const { user, userDocument } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mb-6">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 mr-4">
            <Text className="text-lg font-bold text-gray-900 mb-1">
              ログインしていません
            </Text>
            <Text className="text-gray-500 text-sm">
              ログインしてすべての機能を利用しましょう
            </Text>
          </View>
          <View className="w-12 h-12 bg-gray-100 rounded-full items-center justify-center">
            <User color="#9ca3af" size={24} strokeWidth={2} />
          </View>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/login')}
          className="mt-4 bg-pink-600 py-3 rounded-xl items-center"
        >
          <Text className="text-white font-bold">ログイン / 新規登録</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mb-6">
      <View className="flex-row items-center mb-4">
        <View className="w-16 h-16 bg-pink-100 rounded-full items-center justify-center mr-4">
          <Text className="text-2xl">👤</Text>
        </View>
        <View className="flex-1">
          <Text className="text-xl font-bold text-gray-900 mb-1">
            {userDocument?.displayName || userDocument?.username || 'ユーザー'}
          </Text>
          <Text className="text-gray-500 text-sm">{user.email}</Text>
        </View>
      </View>
      
      <View className="flex-row gap-3">
        <View className="flex-1 bg-gray-50 rounded-xl p-3 items-center">
          <Text className="text-gray-500 text-xs mb-1">保有ポイント</Text>
          <Text className="text-pink-600 font-bold text-lg">
            {userDocument?.points?.toLocaleString() || 0} P
          </Text>
        </View>
        <View className="flex-1 bg-gray-50 rounded-xl p-3 items-center">
          <Text className="text-gray-500 text-xs mb-1">獲得総額</Text>
          <Text className="text-gray-700 font-bold text-lg">
            {userDocument?.totalPointsEarned?.toLocaleString() || 0} P
          </Text>
        </View>
      </View>

      <TouchableOpacity 
        className="mt-4 flex-row items-center justify-between py-2"
        onPress={() => router.push('/profile-edit')}
      >
        <Text className="text-gray-500 font-medium">プロフィール編集</Text>
        <ChevronRight color="#9ca3af" size={16} />
      </TouchableOpacity>
    </View>
  );
}

