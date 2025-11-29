import { Product, SortOption } from '@/components/shop/types';
import { firestore } from '@/config/firebase';
import productsData from '@/data/products.json';
import { useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

const ITEMS_PER_PAGE = 10;

export const useShop = () => {
  // 상품 목록 관련 상태
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date-desc');
  const [currentPage, setCurrentPage] = useState(1);

  // 상품 추가 모달 관련 상태
  const [isAddProductModalVisible, setIsAddProductModalVisible] = useState(false);
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productPrice, setProductPrice] = useState('');

  // 일괄 등록 관련 상태
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [importProgress, setImportProgress] = useState({ current: 0, total: 0 });

  // 정렬 모달 관련 상태
  const [isSortModalVisible, setIsSortModalVisible] = useState(false);

  // 상품 목록 가져오기
  useEffect(() => {
    const unsubscribe = firestore()
      .collection('products')
      .where('isActive', '==', true)
      .onSnapshot(
        (snapshot) => {
          const productsList: Product[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<Product, 'id'>),
          }));
          setProducts(productsList);
          setIsLoadingProducts(false);
        },
        (error) => {
          console.error('Error fetching products:', error);
          setIsLoadingProducts(false);
        }
      );

    return unsubscribe;
  }, []);

  // 필터링 및 정렬된 상품 목록
  const filteredProducts = useMemo(() => {
    let filtered = products;

    // 검색 필터
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query)
      );
    }

    // 가격대 필터
    const min = minPrice.trim() ? Number(minPrice) : 0;
    const max = maxPrice.trim() ? Number(maxPrice) : Infinity;

    if (!Number.isNaN(min) && !Number.isNaN(max)) {
      filtered = filtered.filter(
        (product) => product.price >= min && product.price <= max
      );
    }

    // 정렬
    const sorted = [...filtered];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'date-desc':
        sorted.sort((a, b) => {
          const aTime = a.createdAt?.toDate?.()?.getTime() || 0;
          const bTime = b.createdAt?.toDate?.()?.getTime() || 0;
          return bTime - aTime;
        });
        break;
      case 'date-asc':
        sorted.sort((a, b) => {
          const aTime = a.createdAt?.toDate?.()?.getTime() || 0;
          const bTime = b.createdAt?.toDate?.()?.getTime() || 0;
          return aTime - bTime;
        });
        break;
    }

    return sorted;
  }, [products, searchQuery, minPrice, maxPrice, sortBy]);

  // 페이지네이션
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredProducts.slice(startIndex, endIndex);
  }, [filteredProducts, currentPage]);

  // 상품 추가 폼 리셋
  const resetForm = () => {
    setProductName('');
    setProductDescription('');
    setProductPrice('');
  };

  // 필터 변경 핸들러
  const handleFilterChange = () => {
    setCurrentPage(1);
  };

  // 정렬 선택 핸들러
  const handleSortSelect = (sort: SortOption) => {
    setSortBy(sort);
    setCurrentPage(1);
  };

  // 상품 추가 성공 핸들러
  const handleAddProductSuccess = () => {
    resetForm();
  };

  // 일괄 등록 핸들러
  const handleBulkImport = async (userId: string) => {
    const products = productsData as Array<{ name: string; description?: string; price: number }>;

    if (!Array.isArray(products) || products.length === 0) {
      Alert.alert('エラー', 'products.jsonファイルに有効なデータがありません。');
      return;
    }

    // バリデーション
    const errors: string[] = [];
    products.forEach((product, index) => {
      if (!product.name || typeof product.name !== 'string') {
        errors.push(`商品 ${index + 1}: 商品名が必須です`);
      }
      if (!product.price || typeof product.price !== 'number' || product.price <= 0) {
        errors.push(`商品 ${index + 1}: 有効な価格が必要です`);
      }
    });

    if (errors.length > 0) {
      Alert.alert('入力エラー', errors.slice(0, 5).join('\n') + (errors.length > 5 ? `\n...他 ${errors.length - 5}件` : ''));
      return;
    }

    Alert.alert(
      '確認',
      `products.jsonから${products.length}件の商品を登録しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '登録する',
          onPress: async () => {
            try {
              setIsBulkImporting(true);
              setImportProgress({ current: 0, total: products.length });

              const productsRef = firestore().collection('products');

              // Firestore는 한 번에 최대 500개까지만 배치 가능
              const batchSize = 500;
              let successCount = 0;
              let errorCount = 0;

              for (let i = 0; i < products.length; i += batchSize) {
                const batchProducts = products.slice(i, i + batchSize);
                const batch = firestore().batch();

                for (const product of batchProducts) {
                  const docRef = productsRef.doc();
                  batch.set(docRef, {
                    name: product.name.trim(),
                    description: product.description?.trim() || '',
                    price: product.price,
                    isActive: true,
                    createdBy: userId,
                    createdAt: firestore.FieldValue.serverTimestamp(),
                    updatedAt: firestore.FieldValue.serverTimestamp(),
                  });
                }

                try {
                  await batch.commit();
                  successCount += batchProducts.length;
                  setImportProgress({ current: i + batchProducts.length, total: products.length });
                } catch (error) {
                  errorCount += batchProducts.length;
                  console.error('Error in batch:', error);
                }
              }

              Alert.alert(
                '完了',
                `${successCount}件の商品を登録しました。${errorCount > 0 ? `\n${errorCount}件の登録に失敗しました。` : ''}`
              );
            } catch (error: any) {
              console.error('Error bulk importing products:', error);
              Alert.alert('エラー', '商品の一括登録に失敗しました。もう一度お試しください。');
            } finally {
              setIsBulkImporting(false);
              setImportProgress({ current: 0, total: 0 });
            }
          },
        },
      ]
    );
  };

  return {
    // 상품 목록 관련
    products,
    isLoadingProducts,
    filteredProducts,
    paginatedProducts,
    totalPages,
    currentPage,
    setCurrentPage,
    handlePageChange: setCurrentPage,

    // 검색 및 필터 관련
    searchQuery,
    setSearchQuery,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    sortBy,
    setSortBy,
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
    resetForm,

    // 일괄 등록 관련
    isBulkImporting,
    importProgress,
    handleBulkImport,

    // 정렬 모달 관련
    isSortModalVisible,
    setIsSortModalVisible,
  };
};

