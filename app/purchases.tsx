import { firestore } from '@/config/firebase';
import { useAuth } from '@/hooks/use-auth';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Coins, ShoppingBag, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface Purchase {
  id: string;
  userId: string;
  productId: string;
  productName: string;
  price: number;
  isUsed: boolean;
  purchasedAt: any;
}

export default function PurchasesScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = firestore()
      .collection('purchases')
      .where('userId', '==', user.uid)
      .onSnapshot(
        (snapshot) => {
          const purchasesList: Purchase[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<Purchase, 'id'>),
          }));
          // 클라이언트 측에서 정렬 (purchasedAt 기준 내림차순)
          purchasesList.sort((a, b) => {
            const aTime = a.purchasedAt?.toDate?.()?.getTime() || 0;
            const bTime = b.purchasedAt?.toDate?.()?.getTime() || 0;
            return bTime - aTime;
          });
          setPurchases(purchasesList);
          setIsLoading(false);
        },
        (error) => {
          console.error('Error fetching purchases:', error);
          setIsLoading(false);
        }
      );

    return unsubscribe;
  }, [user]);

  const handleToggleUsed = async (purchaseId: string, currentStatus: boolean) => {
    if (!user) return;

    try {
      setUpdatingId(purchaseId);
      await firestore()
        .collection('purchases')
        .doc(purchaseId)
        .update({
          isUsed: !currentStatus,
        });
    } catch (error: any) {
      console.error('Error updating purchase:', error);
      Alert.alert('エラー', '状態の更新に失敗しました。');
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (timestamp: any): string => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
            <Text className="text-2xl font-bold text-gray-900">購入履歴</Text>
          </View>
        </View>
        <View className="flex-1 justify-center items-center px-6">
          <Text className="text-gray-600 text-center mb-4">
            購入履歴を表示するにはログインが必要です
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
    <View className="flex-1 bg-gray-50">
      {/* 헤더 */}
      <View className="px-6 pt-12 pb-6 bg-white border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-4">
            <ArrowLeft color="#374151" size={24} strokeWidth={2} />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-gray-900">購入履歴</Text>
        </View>
      </View>

      <ScrollView className="flex-1">
        <View className="px-6 pt-6 pb-24">
          {purchases.length === 0 ? (
            <View className="items-center justify-center py-20">
              <View className="w-24 h-24 bg-gray-100 rounded-3xl items-center justify-center mb-4">
                <ShoppingBag color="#9ca3af" size={48} strokeWidth={2} />
              </View>
              <Text className="text-gray-600 text-center text-lg mb-2">
                購入履歴がありません
              </Text>
              <Text className="text-gray-400 text-center text-sm">
                商品を購入すると、ここに表示されます
              </Text>
            </View>
          ) : (
            <>
              <Text className="text-gray-700 text-sm mb-4 font-semibold">
                全{purchases.length}件
              </Text>
              {purchases.map((purchase) => (
                <View
                  key={purchase.id}
                  className="bg-white rounded-3xl p-6 mb-4 border border-gray-100 shadow-sm"
                >
                  <View className="flex-row items-start justify-between mb-4">
                    <View className="flex-1">
                      <Text className="text-lg font-bold text-gray-900 mb-2">
                        {purchase.productName}
                      </Text>
                      <View className="flex-row items-center">
                        <Coins color="#db2777" size={18} strokeWidth={2} />
                        <Text className="text-pink-600 font-semibold ml-1">
                          {purchase.price.toLocaleString()}P
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleToggleUsed(purchase.id, purchase.isUsed)}
                      disabled={updatingId === purchase.id}
                      className={`ml-4 px-4 py-2 rounded-2xl border-2 ${
                        purchase.isUsed
                          ? 'bg-green-50 border-green-500'
                          : 'bg-gray-50 border-gray-300'
                      }`}
                    >
                      {updatingId === purchase.id ? (
                        <ActivityIndicator
                          size="small"
                          color={purchase.isUsed ? '#10b981' : '#6b7280'}
                        />
                      ) : purchase.isUsed ? (
                        <View className="flex-row items-center">
                          <Check color="#10b981" size={18} strokeWidth={2.5} />
                          <Text className="text-green-600 font-semibold ml-1">使用済み</Text>
                        </View>
                      ) : (
                        <View className="flex-row items-center">
                          <X color="#6b7280" size={18} strokeWidth={2.5} />
                          <Text className="text-gray-600 font-semibold ml-1">未使用</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  </View>
                  <View className="border-t border-gray-100 pt-4 mt-4">
                    <Text className="text-gray-500 text-sm">
                      購入日: {formatDate(purchase.purchasedAt)}
                    </Text>
                  </View>
                </View>
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

