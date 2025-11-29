import { useAuth } from '@/hooks/use-auth';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowLeft, Lock, LogIn, Mail } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { toast } from 'sonner-native';

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error('すべてのフィールドを入力してください');
      return;
    }

    setIsLoading(true);
    
    toast.promise(
      signIn(email, password),
      {
        loading: 'ログイン中...',
        success: (result) => {
          setIsLoading(false);
          if (result.success) {
            router.replace('/(tabs)');
            return 'ログインしました';
          } else {
            throw new Error(result.error || 'ログインに失敗しました');
          }
        },
        error: (error) => {
          setIsLoading(false);
          return (error as any).message || 'ログインに失敗しました';
        },
      }
    );
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1"
    >
      <LinearGradient
        colors={['#ec4899', '#db2777', '#be185d']}
        className="flex-1"
      >
        <ScrollView className="flex-1">
          <View className="px-6 pt-16 pb-8">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center mb-8"
            >
              <ArrowLeft color="#ffffff" size={24} strokeWidth={2.5} />
            </TouchableOpacity>

            <View className="mb-12">
              <Text className="text-white text-4xl font-bold mb-2">ログイン</Text>
              <Text className="text-pink-100 text-base">
                アカウントにログインしてください
              </Text>
            </View>

            <View className="bg-white rounded-3xl p-6 mb-6">
              <View className="mb-6">
                <Text className="text-gray-700 font-semibold mb-2">メールアドレス</Text>
                <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border border-gray-100">
                  <Mail color="#db2777" size={20} strokeWidth={2} />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="example@email.com"
                    placeholderTextColor="#9ca3af"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    className="flex-1 ml-3 text-base text-gray-800"
                  />
                </View>
              </View>

              <View className="mb-6">
                <Text className="text-gray-700 font-semibold mb-2">パスワード</Text>
                <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border border-gray-100">
                  <Lock color="#db2777" size={20} strokeWidth={2} />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry
                    className="flex-1 ml-3 text-base text-gray-800"
                  />
                </View>
              </View>

              <TouchableOpacity className="items-end mb-6">
                <Text className="text-pink-600 font-semibold text-sm">
                  パスワードをお忘れですか？
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleLogin}
                disabled={isLoading}
                className={`bg-pink-600 py-4 rounded-2xl flex-row items-center justify-center ${
                  isLoading ? 'opacity-50' : ''
                }`}
              >
                <LogIn color="#ffffff" size={22} strokeWidth={2.5} />
                <Text className="text-white font-bold text-lg ml-2">
                  {isLoading ? 'ログイン中...' : 'ログイン'}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center justify-center">
              <Text className="text-white text-sm">アカウントをお持ちでないですか？</Text>
              <TouchableOpacity onPress={() => router.push('/signup')}>
                <Text className="text-white font-bold text-sm ml-2 underline">
                  新規登録
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}
