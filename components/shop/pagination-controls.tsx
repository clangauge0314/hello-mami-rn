import { Text, TouchableOpacity, View } from 'react-native';

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  return (
    <View className="flex-row items-center justify-center mt-4 mb-6">
      <TouchableOpacity
        onPress={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`px-4 py-2 rounded-2xl mr-2 ${
          currentPage === 1 ? 'bg-gray-100' : 'bg-pink-600'
        }`}
      >
        <Text
          className={`font-semibold ${
            currentPage === 1 ? 'text-gray-400' : 'text-white'
          }`}
        >
          前へ
        </Text>
      </TouchableOpacity>

      <View className="flex-row items-center">
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
          let pageNum: number;
          if (totalPages <= 5) {
            pageNum = i + 1;
          } else if (currentPage <= 3) {
            pageNum = i + 1;
          } else if (currentPage >= totalPages - 2) {
            pageNum = totalPages - 4 + i;
          } else {
            pageNum = currentPage - 2 + i;
          }

          return (
            <TouchableOpacity
              key={pageNum}
              onPress={() => onPageChange(pageNum)}
              className={`w-10 h-10 rounded-2xl items-center justify-center mx-1 ${
                currentPage === pageNum
                  ? 'bg-pink-600'
                  : 'bg-white border border-gray-200'
              }`}
            >
              <Text
                className={`font-semibold ${
                  currentPage === pageNum ? 'text-white' : 'text-gray-700'
                }`}
              >
                {pageNum}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        onPress={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`px-4 py-2 rounded-2xl ml-2 ${
          currentPage === totalPages ? 'bg-gray-100' : 'bg-pink-600'
        }`}
      >
        <Text
          className={`font-semibold ${
            currentPage === totalPages ? 'text-gray-400' : 'text-white'
          }`}
        >
          次へ
        </Text>
      </TouchableOpacity>
    </View>
  );
}

