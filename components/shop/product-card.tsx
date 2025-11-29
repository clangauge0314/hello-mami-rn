import { useRouter } from 'expo-router';
import { Coins } from 'lucide-react-native';
import { Text, TouchableOpacity, View } from 'react-native';
import { Product } from './types';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();

  return (
    <TouchableOpacity
      onPress={() => router.push(`/product/${product.id}` as any)}
      className="w-[48%] bg-white rounded-3xl mb-4 border border-gray-100 shadow-sm overflow-hidden"
    >
      <View className="p-4">
        <Text className="text-base font-bold text-gray-800 mb-1" numberOfLines={2}>
          {product.name}
        </Text>
        {product.description && (
          <Text className="text-xs text-gray-500 mb-2" numberOfLines={2}>
            {product.description}
          </Text>
        )}
        <View className="flex-row items-center justify-between mt-2">
          <View className="flex-row items-center">
            <Coins color="#db2777" size={16} strokeWidth={2.5} />
            <Text className="text-lg font-bold text-pink-600 ml-1">
              {product.price.toLocaleString()}P
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

