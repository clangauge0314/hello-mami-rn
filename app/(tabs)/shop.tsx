import BulkImportProgress from '@/components/shop/bulk-import-progress';
import PaginationControls from '@/components/shop/pagination-controls';
import PointsCard from '@/components/shop/points-card';
import ProductAddModal from '@/components/shop/product-add-modal';
import ProductList from '@/components/shop/product-list';
import SearchAndFilterSection from '@/components/shop/search-and-filter-section';
import ShopHeader from '@/components/shop/shop-header';
import SortModal from '@/components/shop/sort-modal';
import { useAuth } from '@/hooks/use-auth';
import { useShop } from '@/hooks/use-shop';
import { useRouter } from 'expo-router';
import { User } from 'lucide-react-native';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const ITEMS_PER_PAGE = 10;

export default function ShopScreen() {
  const router = useRouter();
  const { user, userDocument, isLoading } = useAuth();
  const {
    // 상품 목록 관련
    isLoadingProducts,
    filteredProducts,
    paginatedProducts,
    totalPages,
    currentPage,
    handlePageChange,

    // 검색 및 필터 관련
    searchQuery,
    setSearchQuery,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    sortBy,
    handleFilterChange,
    handleSortSelect,

    // 상품 추가 모달 관련
    isAddProductModalVisible,
    setIsAddProductModalVisible,
    productName,
    setProductName,
    productDescription,
    setProductDescription,
    productPrice,
    setProductPrice,
    handleAddProductSuccess,

    // 일괄 등록 관련
    isBulkImporting,
    importProgress,
    handleBulkImport,

    // 정렬 모달 관련
    isSortModalVisible,
    setIsSortModalVisible,
  } = useShop();

  const handleBulkImportWithAuth = () => {
    if (!user) {
      Alert.alert('エラー', 'ログインしてください。');
      return;
    }
    handleBulkImport(user.uid);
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
      <View className="flex-1 justify-center items-center bg-gray-50 px-6">
        <View className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm items-center">
          <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
            <User color="#d1d5db" size={40} strokeWidth={2} />
          </View>
          <Text className="text-xl font-bold text-gray-800 mb-2">ログインが必要です</Text>
          <Text className="text-gray-500 text-center mb-6">
            ショップ機能を使用するにはログインしてください
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/login')}
            className="bg-pink-600 px-8 py-4 rounded-2xl"
          >
            <Text className="text-white font-bold text-base">ログイン</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <>
      <ProductAddModal
        visible={isAddProductModalVisible}
        onClose={() => setIsAddProductModalVisible(false)}
        productName={productName}
        onProductNameChange={setProductName}
        productDescription={productDescription}
        onProductDescriptionChange={setProductDescription}
        productPrice={productPrice}
        onProductPriceChange={setProductPrice}
        userId={user.uid}
        onSuccess={handleAddProductSuccess}
      />

      <ScrollView className="flex-1 bg-gray-50 mt-6">
        <View className="px-6 pt-12 pb-6">
          <ShopHeader
            onBulkImport={handleBulkImportWithAuth}
            onAddProduct={() => setIsAddProductModalVisible(true)}
            isBulkImporting={isBulkImporting}
          />

          {isBulkImporting && (
            <BulkImportProgress
              current={importProgress.current}
              total={importProgress.total}
            />
          )}

          <SearchAndFilterSection
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            minPrice={minPrice}
            onMinPriceChange={setMinPrice}
            maxPrice={maxPrice}
            onMaxPriceChange={setMaxPrice}
            sortBy={sortBy}
            onSortPress={() => setIsSortModalVisible(true)}
            onFilterChange={handleFilterChange}
          />

          <PointsCard
            points={userDocument?.points || 0}
            totalPointsEarned={userDocument?.totalPointsEarned || 0}
          />

          <ProductList
            products={paginatedProducts}
            isLoading={isLoadingProducts}
            currentPage={currentPage}
            totalItems={filteredProducts.length}
            itemsPerPage={ITEMS_PER_PAGE}
          />

          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </View>
      </ScrollView>

      <SortModal
        visible={isSortModalVisible}
        onClose={() => setIsSortModalVisible(false)}
        currentSort={sortBy}
        onSortSelect={handleSortSelect}
      />
    </>
  );
}
