import MenuItem from '@/components/settings/menu-item';
import MenuSection from '@/components/settings/menu-section';
import ProfileSection from '@/components/settings/profile-section';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'expo-router';
import { BookHeart, CircleHelp, FileText, Globe, LogOut, Shield, Trophy } from 'lucide-react-native';
import { Alert, ScrollView, Text, View } from 'react-native';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert(
      'ログアウト',
      'ログアウトしてもよろしいですか？',
      [
        {
          text: 'キャンセル',
          style: 'cancel',
        },
        {
          text: 'ログアウト',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              router.replace('/login');
            } catch (error) {
              console.error('Error logging out:', error);
              Alert.alert('エラー', 'ログアウトに失敗しました');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="px-6 pt-12 pb-6">
        {/* 헤더 */}
        <View className="mb-8">
          <Text className="text-4xl font-bold text-gray-900 mb-2">設定</Text>
          <Text className="text-gray-500">アプリをカスタマイズ</Text>
        </View>

        {/* 프로필 섹션 */}
        <ProfileSection />

        {/* 콘텐츠 섹션 */}
        <MenuSection title="コンテンツ">
          <MenuItem
            icon={<BookHeart size={22} color="#6b7280" />}
            label="みんなの感謝・反省ノート"
            onPress={() => router.push('/reflections')}
          />
          <MenuItem
            icon={<Trophy size={22} color="#fbbf24" />}
            label="ポイントランキング"
            onPress={() => router.push('/ranking')}
            isLast
          />
        </MenuSection>

        {/* 계정 섹션 (로그인 시에만 표시) */}
        {user && (
          <MenuSection title="アカウント">
            <MenuItem
              icon={<LogOut size={22} color="#ef4444" />}
              label="ログアウト"
              onPress={handleLogout}
              isDestructive
              isLast
            />
          </MenuSection>
        )}

        <View className="items-center mt-4 mb-8">
          <Text className="text-gray-400 text-xs">バージョン 1.0.0</Text>
        </View>
      </View>
    </ScrollView>
  );
}
