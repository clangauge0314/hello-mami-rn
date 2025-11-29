import { ArrowDown, ArrowUp, Calendar, Search, X } from 'lucide-react-native';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SortOption } from './types';

interface SearchAndFilterSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  minPrice: string;
  onMinPriceChange: (price: string) => void;
  maxPrice: string;
  onMaxPriceChange: (price: string) => void;
  sortBy: SortOption;
  onSortPress: () => void;
  onFilterChange?: () => void;
}

export default function SearchAndFilterSection({
  searchQuery,
  onSearchChange,
  minPrice,
  onMinPriceChange,
  maxPrice,
  onMaxPriceChange,
  sortBy,
  onSortPress,
  onFilterChange,
}: SearchAndFilterSectionProps) {
  const handleClearPrice = () => {
    onMinPriceChange('');
    onMaxPriceChange('');
    onFilterChange?.();
  };

  const handleSearchChange = (query: string) => {
    onSearchChange(query);
    onFilterChange?.();
  };

  const handleMinPriceChange = (price: string) => {
    onMinPriceChange(price);
    onFilterChange?.();
  };

  const handleMaxPriceChange = (price: string) => {
    onMaxPriceChange(price);
    onFilterChange?.();
  };

  return (
    <View className="mb-6">
      {/* 검색 바 */}
      <View className="mb-4">
        <View className="flex-row items-center bg-white rounded-2xl px-4 py-3 border border-gray-200">
          <Search color="#9ca3af" size={20} strokeWidth={2} />
          <TextInput
            className="flex-1 ml-3 text-gray-900"
            placeholder="商品名で検索..."
            value={searchQuery}
            onChangeText={handleSearchChange}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                onSearchChange('');
                onFilterChange?.();
              }}
            >
              <X color="#9ca3af" size={20} strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 가격대 필터 */}
      <View className="mb-4">
        <Text className="text-gray-700 text-sm mb-2 font-semibold">価格で検索</Text>
        <View className="flex-row items-center">
          <TextInput
            className="flex-1 border border-gray-200 rounded-2xl px-3 py-2 text-gray-900 mr-2"
            placeholder="最小価格"
            value={minPrice}
            onChangeText={handleMinPriceChange}
            keyboardType="numeric"
          />
          <Text className="text-gray-500 mx-2">〜</Text>
          <TextInput
            className="flex-1 border border-gray-200 rounded-2xl px-3 py-2 text-gray-900"
            placeholder="最大価格"
            value={maxPrice}
            onChangeText={handleMaxPriceChange}
            keyboardType="numeric"
          />
          {(minPrice.length > 0 || maxPrice.length > 0) && (
            <TouchableOpacity onPress={handleClearPrice} className="ml-2 px-3 py-2">
              <X color="#9ca3af" size={20} strokeWidth={2} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 정렬 선택 */}
      <View className="mb-4">
        <Text className="text-gray-700 text-sm mb-2 font-semibold">並び替え</Text>
        <TouchableOpacity
          onPress={onSortPress}
          className="flex-row items-center justify-between bg-white rounded-2xl px-4 py-3 border border-gray-200"
        >
          <View className="flex-row items-center">
            {sortBy === 'price-asc' && <ArrowUp color="#ec4899" size={18} strokeWidth={2} />}
            {sortBy === 'price-desc' && <ArrowDown color="#ec4899" size={18} strokeWidth={2} />}
            {(sortBy === 'date-desc' || sortBy === 'date-asc') && (
              <Calendar color="#ec4899" size={18} strokeWidth={2} />
            )}
            <Text className="ml-2 text-gray-900 font-medium">
              {sortBy === 'price-asc' && '価格: 安い順'}
              {sortBy === 'price-desc' && '価格: 高い順'}
              {sortBy === 'date-desc' && '新着順'}
              {sortBy === 'date-asc' && '古い順'}
            </Text>
          </View>
          <Text className="text-gray-400">▼</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

