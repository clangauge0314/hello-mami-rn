import { ArrowDown, ArrowUp, Calendar, X } from 'lucide-react-native';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { SortOption } from './types';

interface SortModalProps {
  visible: boolean;
  onClose: () => void;
  currentSort: SortOption;
  onSortSelect: (sort: SortOption) => void;
}

export default function SortModal({
  visible,
  onClose,
  currentSort,
  onSortSelect,
}: SortModalProps) {
  const handleSortSelect = (sort: SortOption) => {
    onSortSelect(sort);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl p-6">
          <View className="flex-row items-center justify-between mb-6">
            <Text className="text-2xl font-bold text-gray-900">並び替え</Text>
            <TouchableOpacity onPress={onClose}>
              <X color="#9ca3af" size={24} strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View>
            <TouchableOpacity
              onPress={() => handleSortSelect('price-asc')}
              className={`flex-row items-center p-4 rounded-2xl border-2 mb-2 ${
                currentSort === 'price-asc'
                  ? 'border-pink-600 bg-pink-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <ArrowUp
                color={currentSort === 'price-asc' ? '#ec4899' : '#9ca3af'}
                size={20}
                strokeWidth={2}
              />
              <Text
                className={`ml-3 text-base font-medium ${
                  currentSort === 'price-asc' ? 'text-pink-600' : 'text-gray-700'
                }`}
              >
                価格: 安い順
              </Text>
              {currentSort === 'price-asc' && (
                <Text className="ml-auto text-pink-600 font-bold">✓</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSortSelect('price-desc')}
              className={`flex-row items-center p-4 rounded-2xl border-2 mb-2 ${
                currentSort === 'price-desc'
                  ? 'border-pink-600 bg-pink-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <ArrowDown
                color={currentSort === 'price-desc' ? '#ec4899' : '#9ca3af'}
                size={20}
                strokeWidth={2}
              />
              <Text
                className={`ml-3 text-base font-medium ${
                  currentSort === 'price-desc' ? 'text-pink-600' : 'text-gray-700'
                }`}
              >
                価格: 高い順
              </Text>
              {currentSort === 'price-desc' && (
                <Text className="ml-auto text-pink-600 font-bold">✓</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSortSelect('date-desc')}
              className={`flex-row items-center p-4 rounded-2xl border-2 mb-2 ${
                currentSort === 'date-desc'
                  ? 'border-pink-600 bg-pink-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Calendar
                color={currentSort === 'date-desc' ? '#ec4899' : '#9ca3af'}
                size={20}
                strokeWidth={2}
              />
              <Text
                className={`ml-3 text-base font-medium ${
                  currentSort === 'date-desc' ? 'text-pink-600' : 'text-gray-700'
                }`}
              >
                新着順
              </Text>
              {currentSort === 'date-desc' && (
                <Text className="ml-auto text-pink-600 font-bold">✓</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSortSelect('date-asc')}
              className={`flex-row items-center p-4 rounded-2xl border-2 ${
                currentSort === 'date-asc'
                  ? 'border-pink-600 bg-pink-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <Calendar
                color={currentSort === 'date-asc' ? '#ec4899' : '#9ca3af'}
                size={20}
                strokeWidth={2}
              />
              <Text
                className={`ml-3 text-base font-medium ${
                  currentSort === 'date-asc' ? 'text-pink-600' : 'text-gray-700'
                }`}
              >
                古い順
              </Text>
              {currentSort === 'date-asc' && (
                <Text className="ml-auto text-pink-600 font-bold">✓</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

