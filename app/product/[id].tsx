import { firestore } from '@/config/firebase';
import { useAuth } from '@/hooks/use-auth';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Coins, ShoppingBag } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  isActive: boolean;
  createdAt: any;
}

export default function ProductDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, userDocument } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      router.back();
      return;
    }

    const unsubscribe = firestore()
      .collection('products')
      .doc(id)
      .onSnapshot(
        (doc) => {
          if (doc.exists) {
            const data = doc.data() as Omit<Product, 'id'>;
            setProduct({
              id: doc.id,
              ...data,
            });
          } else {
            Alert.alert('エラー', '商品が見つかりませんでした。', [
              { text: 'OK', onPress: () => router.back() },
            ]);
          }
          setIsLoading(false);
        },
        (error) => {
          console.error('Error fetching product:', error);
          Alert.alert('エラー', '商品の取得に失敗しました。', [
            { text: 'OK', onPress: () => router.back() },
          ]);
          setIsLoading(false);
        }
      );

    return unsubscribe;
  }, [id, router]);

  const handlePurchase = () => {
    if (!user || !userDocument) {
      Alert.alert('エラー', 'ログインしてください。');
      return;
    }

    if (!product) return;

    if (userDocument.points < product.price) {
      Alert.alert('ポイント不足', 'ポイントが不足しています。');
      return;
    }

    Alert.alert(
      '購入確認',
      `${product.name}を${product.price.toLocaleString()}ポイントで購入しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '購入する',
          onPress: async () => {
            try {
              // 구매 이력 저장
              await firestore()
                .collection('purchases')
                .add({
                  userId: user.uid,
                  productId: product.id,
                  productName: product.name,
                  price: product.price,
                  isUsed: false,
                  purchasedAt: firestore.FieldValue.serverTimestamp(),
                });

              // 유저 포인트 차감
              await firestore()
                .collection('users')
                .doc(user.uid)
                .update({
                  points: firestore.FieldValue.increment(-product.price),
                  updatedAt: firestore.FieldValue.serverTimestamp(),
                });

              Alert.alert('完了', '購入が完了しました！', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (error: any) {
              console.error('Error purchasing product:', error);
              Alert.alert('エラー', '購入に失敗しました。もう一度お試しください。');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#db2777" />
      </View>
    );
  }

  if (!product) {
    return null;
  }

  const formatDate = (timestamp: any): string => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        <View className="px-6 pt-12 pb-24">
          {/* 상품 정보 카드 */}
          <View className="bg-white rounded-3xl p-6 mb-6 border border-gray-100 shadow-sm">
            <View className="items-center mb-6">
              <View className="w-24 h-24 bg-pink-100 rounded-3xl items-center justify-center mb-4">
                <ShoppingBag color="#db2777" size={48} strokeWidth={2} />
              </View>
              <Text className="text-2xl font-bold text-gray-800 text-center mb-2">
                {product.name}
              </Text>
              {product.description && (
                <Text className="text-gray-600 text-center leading-6">
                  {product.description}
                </Text>
              )}
            </View>

            <View className="border-t border-gray-100 pt-6 mt-6">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-gray-600 text-sm">価格</Text>
                <View className="flex-row items-center">
                  <Coins color="#db2777" size={24} strokeWidth={2.5} />
                  <Text className="text-3xl font-bold text-pink-600 ml-2">
                    {product.price.toLocaleString()}P
                  </Text>
                </View>
              </View>

              {product.createdAt && (
                <View className="flex-row items-center justify-between">
                  <Text className="text-gray-600 text-sm">登録日</Text>
                  <Text className="text-gray-800 font-semibold">
                    {formatDate(product.createdAt)}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* 포인트 정보 */}
          {user && userDocument && (
            <View className="bg-white rounded-3xl p-6 mb-6 border border-gray-100 shadow-sm overflow-hidden">
              <LinearGradient
                colors={['#fef3f2', '#fce7f3']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="absolute inset-0"
              />
              <View className="relative">
                <Text className="text-gray-600 text-sm mb-2">保有ポイント</Text>
                <Text className="text-2xl font-bold text-pink-600 mb-4">
                  {userDocument.points.toLocaleString()}P
                </Text>
                <View className="h-px bg-gray-200 mb-4" />
                <View className="flex-row items-center justify-between">
                  <Text className="text-gray-600 text-sm">購入後残高</Text>
                  <Text className="text-lg font-semibold text-gray-700">
                    {userDocument.points >= product.price
                      ? (userDocument.points - product.price).toLocaleString()
                      : 0}
                    P
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* 구매 버튼 */}
          {user && userDocument ? (
            <TouchableOpacity
              onPress={handlePurchase}
              disabled={userDocument.points < product.price}
              className={`rounded-3xl p-6 items-center ${
                userDocument.points >= product.price
                  ? 'bg-pink-600'
                  : 'bg-gray-300'
              }`}
            >
              <Text className="text-white text-lg font-bold">
                {userDocument.points >= product.price
                  ? '購入する'
                  : 'ポイント不足'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="bg-white rounded-3xl p-6 border border-gray-100 items-center">
              <Text className="text-gray-600 mb-4">購入するにはログインが必要です</Text>
              <TouchableOpacity
                onPress={() => router.push('/login')}
                className="bg-pink-600 px-8 py-3 rounded-2xl"
              >
                <Text className="text-white font-bold">ログイン</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

