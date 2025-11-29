import { firestore } from '@/config/firebase';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function ProfileEditScreen() {
  const router = useRouter();
  const { user, userDocument } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (userDocument) {
      setDisplayName(userDocument.displayName || userDocument.username || '');
      setBio(userDocument.bio || '');
      setIsLoading(false);
    } else if (user) {
      const loadUserData = async () => {
        try {
          const userDoc = await firestore().collection('users').doc(user.uid).get();
          if (userDoc.exists()) {
            const data = userDoc.data();
            setDisplayName(data?.displayName || data?.username || '');
            setBio(data?.bio || '');
          }
        } catch (error) {
          console.error('Error loading user data:', error);
        } finally {
          setIsLoading(false);
        }
      };
      loadUserData();
    } else {
      setIsLoading(false);
    }
  }, [user, userDocument]);

  const handleSave = async () => {
    if (!user) {
      Alert.alert('エラー', 'ログインが必要です');
      return;
    }

    if (!displayName.trim()) {
      Alert.alert('エラー', '表示名を入力してください');
      return;
    }

    setIsSaving(true);
    try {
      await firestore().collection('users').doc(user.uid).update({
        displayName: displayName.trim(),
        bio: bio.trim() || null,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      Alert.alert('完了', 'プロフィールを更新しました', [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('エラー', 'プロフィールの更新に失敗しました');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#db2777" />
      </View>
    );
  }

  if (!user) {
    return (
      <View className="flex-1 bg-gray-50">
        <View className="px-6 pt-12 pb-6 bg-white border-b border-gray-200">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <ArrowLeft color="#374151" size={24} strokeWidth={2} />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-gray-900">プロフィール編集</Text>
          </View>
        </View>
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-gray-600 text-center mb-4">
            プロフィールを編集するにはログインが必要です
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/login')}
            className="bg-pink-600 px-8 py-3 rounded-2xl"
          >
            <Text className="text-white font-bold">ログイン</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-gray-50"
    >
      <View className="px-6 pt-12 pb-6 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <ArrowLeft color="#374151" size={24} strokeWidth={2} />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-gray-900">プロフィール編集</Text>
          </View>
          <TouchableOpacity
            onPress={handleSave}
            disabled={isSaving || !displayName.trim()}
            className={`px-4 py-2 rounded-xl flex-row items-center ${
              isSaving || !displayName.trim() ? 'bg-gray-200' : 'bg-pink-600'
            }`}
          >
            {isSaving ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <>
                <Check color="white" size={18} />
                <Text className="text-white font-bold ml-1">保存</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-6 pt-6">
        <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mb-6">
          <View className="flex-row items-center mb-6">
            <View className="w-20 h-20 bg-pink-100 rounded-full items-center justify-center mr-4">
              <Text className="text-3xl">👤</Text>
            </View>
            <View className="flex-1">
              <Text className="text-lg font-bold text-gray-900 mb-1">
                {displayName || 'ユーザー'}
              </Text>
              <Text className="text-gray-500 text-sm">{user.email}</Text>
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-gray-700 font-bold text-sm mb-2">
              表示名 <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className="bg-gray-50 rounded-xl p-4 text-base text-gray-800 border border-gray-200"
              placeholder="表示名を入力してください"
              placeholderTextColor="#9ca3af"
              value={displayName}
              onChangeText={setDisplayName}
              maxLength={20}
            />
            <Text className="text-gray-400 text-xs mt-1">
              {displayName.length}/20
            </Text>
          </View>

          <View>
            <Text className="text-gray-700 font-bold text-sm mb-2">
              自己紹介
            </Text>
            <TextInput
              className="bg-gray-50 rounded-xl p-4 text-base text-gray-800 border border-gray-200"
              placeholder="自己紹介を入力してください（任意）"
              placeholderTextColor="#9ca3af"
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={200}
            />
            <Text className="text-gray-400 text-xs mt-1">
              {bio.length}/200
            </Text>
          </View>
        </View>

        <View className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm mb-6">
          <Text className="text-gray-700 font-bold text-sm mb-4">アカウント情報</Text>
          
          <View className="mb-4 pb-4 border-b border-gray-100">
            <Text className="text-gray-500 text-xs mb-1">メールアドレス</Text>
            <Text className="text-gray-900 font-medium">{user.email}</Text>
          </View>

          <View>
            <Text className="text-gray-500 text-xs mb-1">ユーザーID</Text>
            <Text className="text-gray-400 text-xs font-mono">{user.uid}</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

