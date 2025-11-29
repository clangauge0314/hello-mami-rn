import { useAuth } from '@/hooks/use-auth';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowLeft, Lock, Mail, User, UserPlus } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { toast } from 'sonner-native';

export default function SignupScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    if (!email || !password || !username) {
      toast.error('すべてのフィールドを入力してください');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('パスワードが一致しません');
      return;
    }

    if (password.length < 6) {
      toast.error('パスワードは6文字以上である必要があります');
      return;
    }

    setIsLoading(true);
    
    toast.promise(
      signUp(email, password, username),
      {
        loading: '登録中...',
        success: (result) => {
          setIsLoading(false);
          if (result.success) {
            router.replace('/(tabs)');
            return 'アカウントが作成されました';
          } else {
            throw new Error(result.error || 'アカウント作成に失敗しました');
          }
        },
        error: (error) => {
          setIsLoading(false);
          return error.message || 'アカウント作成に失敗しました';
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
              <Text className="text-white text-4xl font-bold mb-2">新規登録</Text>
              <Text className="text-pink-100 text-base">
                新しいアカウントを作成しましょう
              </Text>
            </View>

            <View className="bg-white rounded-3xl p-6 mb-6">
              <View className="mb-6">
                <Text className="text-gray-700 font-semibold mb-2">ユーザー名</Text>
                <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border border-gray-100">
                  <User color="#db2777" size={20} strokeWidth={2} />
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="ユーザー名"
                    placeholderTextColor="#9ca3af"
                    className="flex-1 ml-3 text-base text-gray-800"
                  />
                </View>
              </View>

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

              <View className="mb-6">
                <Text className="text-gray-700 font-semibold mb-2">パスワード確認</Text>
                <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border border-gray-100">
                  <Lock color="#db2777" size={20} strokeWidth={2} />
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="••••••••"
                    placeholderTextColor="#9ca3af"
                    secureTextEntry
                    className="flex-1 ml-3 text-base text-gray-800"
                  />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleSignup}
                disabled={isLoading}
                className={`bg-pink-600 py-4 rounded-2xl flex-row items-center justify-center ${
                  isLoading ? 'opacity-50' : ''
                }`}
              >
                <UserPlus color="#ffffff" size={22} strokeWidth={2.5} />
                <Text className="text-white font-bold text-lg ml-2">
                  {isLoading ? '登録中...' : '新規登録'}
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center justify-center">
              <Text className="text-white text-sm">すでにアカウントをお持ちですか？</Text>
              <TouchableOpacity onPress={() => router.push('/login')}>
                <Text className="text-white font-bold text-sm ml-2 underline">
                  ログイン
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}
