import { useRouter } from 'expo-router';
import { FileText, History } from 'lucide-react-native';
import { Text, TouchableOpacity, View } from 'react-native';

interface ShopHeaderProps {
  onBulkImport: () => void;
  onAddProduct: () => void;
  isBulkImporting: boolean;
}

export default function ShopHeader({
  onBulkImport,
  onAddProduct,
  isBulkImporting,
}: ShopHeaderProps) {
  const router = useRouter();

  return (
    <View className="mb-6 flex-row items-center justify-between">
      <View>
        <Text className="text-4xl font-bold text-pink-600 mb-2">ショップ</Text>
        <Text className="text-gray-600">素敵なアイテムを見つけよう</Text>
      </View>

      <View className="flex-row">
        <TouchableOpacity
          onPress={() => router.push('/purchases' as any)}
          className="bg-blue-600 px-4 py-2 rounded-2xl mr-2"
        >
          <History color="#ffffff" size={16} strokeWidth={2.5} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onBulkImport}
          disabled={isBulkImporting}
          className={`px-4 py-2 rounded-2xl mr-2 ${
            isBulkImporting ? 'bg-gray-400' : 'bg-gray-600'
          }`}
        >
          <FileText color="#ffffff" size={16} strokeWidth={2.5} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onAddProduct}
          className="bg-pink-600 px-4 py-2 rounded-2xl"
        >
          <Text className="text-white text-xs font-bold">商品追加</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

