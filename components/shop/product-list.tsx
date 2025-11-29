import { ShoppingBag } from 'lucide-react-native';
import { ActivityIndicator, Text, View } from 'react-native';
import { Product } from './types';
import ProductCard from './product-card';

interface ProductListProps {
  products: Product[];
  isLoading: boolean;
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
}

export default function ProductList({
  products,
  isLoading,
  currentPage,
  totalItems,
  itemsPerPage,
}: ProductListProps) {
  if (isLoading) {
    return (
      <View className="py-12 items-center">
        <ActivityIndicator size="large" color="#db2777" />
      </View>
    );
  }

  if (products.length === 0) {
    return (
      <View className="py-12 items-center px-6 bg-white rounded-3xl border border-gray-100">
        <View className="w-16 h-16 bg-gray-50 rounded-full items-center justify-center mb-3">
          <ShoppingBag color="#d1d5db" size={32} strokeWidth={2} />
        </View>
        <Text className="text-gray-400 text-base font-semibold mb-1">
          商品が見つかりませんでした
        </Text>
        <Text className="text-gray-300 text-sm text-center">
          検索条件を変更してお試しください
        </Text>
      </View>
    );
  }

  return (
    <>
      <View className="flex-row flex-wrap justify-between">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </View>
      <Text className="text-center text-gray-400 text-sm mb-4 mt-4">
        {totalItems}件中 {(currentPage - 1) * itemsPerPage + 1}-
        {Math.min(currentPage * itemsPerPage, totalItems)}件を表示
      </Text>
    </>
  );
}

