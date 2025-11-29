import { LinearGradient } from 'expo-linear-gradient';
import { Coins, LogIn, User } from 'lucide-react-native';
import { Text, TouchableOpacity, View } from 'react-native';

interface ProfileHeaderProps {
  isLoggedIn?: boolean;
  username?: string;
  points?: number;
  onLoginPress?: () => void;
}

export default function ProfileHeader({ 
  isLoggedIn = false,
  username = 'ユーザー名', 
  points = 0,
  onLoginPress
}: ProfileHeaderProps) {
  if (!isLoggedIn) {
    return (
      <View className="bg-white rounded-3xl p-5 mb-6 border border-gray-100 shadow-sm">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <View className="w-16 h-16 rounded-full bg-gray-100 items-center justify-center mr-4">
              <User color="#d1d5db" size={32} strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-800">ログインを</Text>
              <Text className="text-xl font-bold text-gray-800">お願いします</Text>
            </View>
          </View>
          <TouchableOpacity 
            onPress={onLoginPress}
            className="bg-pink-600 px-6 py-3 rounded-2xl flex-row items-center shadow-md"
          >
            <LogIn color="#ffffff" size={20} strokeWidth={2.5} />
            <Text className="text-white font-bold ml-2">ログイン</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="bg-white rounded-3xl p-5 mb-6 border border-gray-100 shadow-sm">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <LinearGradient
            colors={['#ec4899', '#db2777']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="w-16 h-16 rounded-full items-center justify-center mr-4 shadow-lg"
          >
            <User color="#ffffff" size={32} strokeWidth={2.5} />
          </LinearGradient>
          <View>
            <Text className="text-2xl font-bold text-gray-800">{username}</Text>
            <View className="flex-row items-center mt-1">
              <View className="bg-pink-100 px-3 py-1.5 rounded-full flex-row items-center">
                <Coins color="#db2777" size={14} strokeWidth={2.5} />
                <Text className="text-sm font-bold text-pink-600 ml-1.5">{points.toLocaleString()}P</Text>
              </View>
            </View>
          </View>
        </View>
        <TouchableOpacity 
          onPress={onLoginPress}
          className="bg-pink-600 px-6 py-3 rounded-2xl flex-row items-center shadow-md"
        >
          <LogIn color="#ffffff" size={20} strokeWidth={2.5} />
          <Text className="text-white font-bold ml-2">ログアウト</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

