import { firestore } from '@/config/firebase';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'expo-router';
import { ArrowLeft, Crown, Medal, Trophy, Coins } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';

interface RankingUser {
  uid: string;
  nickname: string;
  points: number;
  totalPointsEarned: number;
  activityCount: number;
  rank: number;
}

export default function RankingScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [rankings, setRankings] = useState<RankingUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [myRank, setMyRank] = useState<RankingUser | null>(null);

  useEffect(() => {
    const fetchRankings = async () => {
      try {
        const snapshot = await firestore()
          .collection('users')
          .orderBy('totalPointsEarned', 'desc')
          .limit(50)
          .get();

        console.log('[ranking] Total users fetched:', snapshot.size);

        const list = snapshot.docs.map((doc, index) => {
          const data = doc.data();
          console.log(`[ranking] User ${index + 1}:`, {
            uid: doc.id,
            data: data,
            nickname: data.nickname,
            displayName: data.displayName,
            username: data.username,
            points: data.points,
            totalPointsEarned: data.totalPointsEarned,
            activityCount: data.activityCount,
          });
          
          return {
            uid: doc.id,
            nickname: data.displayName || data.username || data.nickname || 'ユーザー',
            points: data.points || 0,
            totalPointsEarned: data.totalPointsEarned || 0,
            activityCount: data.activityCount || 0,
            rank: index + 1,
          };
        });

        console.log('[ranking] Final rankings list:', list);
        setRankings(list);

        if (user) {
          const me = list.find(item => item.uid === user.uid);
          if (me) {
            setMyRank(me);
          }
        }
      } catch (error) {
        console.error('Error fetching rankings:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRankings();
  }, [user]);

  const renderRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown color="#fbbf24" size={24} fill="#fbbf24" />;
      case 2:
        return <Medal color="#9ca3af" size={24} fill="#9ca3af" />;
      case 3:
        return <Medal color="#b45309" size={24} fill="#b45309" />;
      default:
        return <Text className="text-gray-500 font-bold w-6 text-center">{rank}</Text>;
    }
  };

  const renderItem = ({ item }: { item: RankingUser }) => {
    const isMe = user?.uid === item.uid;
    return (
      <View className={`p-4 mx-4 mb-3 bg-white rounded-2xl border ${isMe ? 'border-pink-500 bg-pink-50' : 'border-gray-100'} shadow-sm`}>
        <View className="flex-row items-center mb-3">
          <View className="w-10 items-center justify-center mr-4">
            {renderRankIcon(item.rank)}
          </View>
          <View className="flex-1">
            <Text className={`font-bold text-base ${isMe ? 'text-pink-700' : 'text-gray-800'}`}>
              {item.nickname}
            </Text>
            {isMe && (
              <Text className="text-pink-600 text-xs font-medium mt-0.5">あなた</Text>
            )}
          </View>
          <View className="items-end">
            <View className="flex-row items-center">
              <Trophy color="#fbbf24" size={16} />
              <Text className="text-pink-600 font-bold text-lg ml-1">
                {item.totalPointsEarned.toLocaleString()}
              </Text>
              <Text className="text-gray-400 text-xs font-medium ml-0.5">P</Text>
            </View>
            <Text className="text-gray-400 text-xs mt-0.5">総獲得</Text>
          </View>
        </View>
        
        <View className="flex-row items-center pt-3 border-t border-gray-100">
          <View className="flex-row items-center">
            <Coins color="#db2777" size={14} />
            <Text className="text-gray-600 text-xs ml-1.5">
              保有: <Text className="font-bold text-pink-600">{item.points.toLocaleString()}P</Text>
            </Text>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#db2777" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="px-6 pt-12 pb-6 bg-white border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <ArrowLeft color="#374151" size={24} strokeWidth={2} />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-gray-900">ランキング</Text>
        </View>
      </View>

      <FlatList
        data={rankings}
        renderItem={renderItem}
        keyExtractor={item => item.uid}
        contentContainerStyle={{ paddingVertical: 16 }}
        ListHeaderComponent={
          <View className="items-center mb-6 px-4">
            <View className="w-20 h-20 bg-yellow-100 rounded-full items-center justify-center mb-3">
              <Trophy color="#eab308" size={40} />
            </View>
            <Text className="text-gray-800 font-bold text-lg">獲得ポイントランキング</Text>
            <Text className="text-gray-500 text-xs">毎日の活動でポイントを貯めよう！</Text>
          </View>
        }
        ListEmptyComponent={
          <View className="items-center py-10">
            <Text className="text-gray-400">ランキングデータがありません</Text>
          </View>
        }
      />

      {myRank && (
        <View className="bg-white border-t border-gray-200 p-4 shadow-lg">
          <View className="bg-pink-50 p-4 rounded-2xl border border-pink-200">
            <View className="flex-row items-center justify-between mb-2">
              <View className="flex-row items-center">
                <View className="w-10 h-10 bg-pink-600 rounded-full items-center justify-center mr-3">
                  <Text className="text-white font-bold">{myRank.rank}</Text>
                </View>
                <View>
                  <Text className="font-bold text-gray-900 text-base">あなたの順位</Text>
                  <Text className="text-gray-600 text-xs">{myRank.nickname}</Text>
                </View>
              </View>
              <View className="items-end">
                <View className="flex-row items-center">
                  <Trophy color="#fbbf24" size={18} />
                  <Text className="text-pink-600 font-bold text-xl ml-1">
                    {myRank.totalPointsEarned.toLocaleString()}
                  </Text>
                  <Text className="text-gray-400 text-xs ml-1">P</Text>
                </View>
                <Text className="text-gray-400 text-xs mt-0.5">総獲得ポイント</Text>
              </View>
            </View>
            <View className="flex-row items-center pt-3 border-t border-pink-200 mt-2">
              <View className="flex-row items-center">
                <Coins color="#db2777" size={14} />
                <Text className="text-gray-700 text-xs ml-1.5">
                  現在の保有ポイント: <Text className="font-bold text-pink-600">{myRank.points.toLocaleString()}P</Text>
                </Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
