import { firestore } from '@/config/firebase';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface ProductAddModalProps {
  visible: boolean;
  onClose: () => void;
  productName: string;
  onProductNameChange: (name: string) => void;
  productDescription: string;
  onProductDescriptionChange: (description: string) => void;
  productPrice: string;
  onProductPriceChange: (price: string) => void;
  userId: string | undefined;
  onSuccess: () => void;
}

export default function ProductAddModal({
  visible,
  onClose,
  productName,
  onProductNameChange,
  productDescription,
  onProductDescriptionChange,
  productPrice,
  onProductPriceChange,
  userId,
  onSuccess,
}: ProductAddModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!userId) {
      Alert.alert('エラー', 'ログインしてください。');
      return;
    }

    if (!productName.trim() || !productPrice.trim()) {
      Alert.alert('入力エラー', '商品名と価格は必須です。');
      return;
    }

    const priceNumber = Number(productPrice);
    if (Number.isNaN(priceNumber) || priceNumber <= 0) {
      Alert.alert('入力エラー', '価格には0より大きい数値を入力してください。');
      return;
    }

    try {
      setIsSubmitting(true);
      const productsRef = firestore().collection('products');
      await productsRef.add({
        name: productName.trim(),
        description: productDescription.trim(),
        price: priceNumber,
        isActive: true,
        createdBy: userId,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });

      Alert.alert('完了', '商品を登録しました。');
      setIsSubmitting(false);
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error adding product:', error);
      Alert.alert('エラー', '商品の登録に失敗しました。もう一度お試しください。');
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={() => {
        if (!isSubmitting) {
          onClose();
        }
      }}
    >
      <View className="flex-1 bg-black/40 justify-center">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1 justify-center"
        >
          <View className="mx-5 bg-white rounded-3xl p-6">
            <Text className="text-xl font-bold text-gray-800 mb-4">商品を追加</Text>

            <ScrollView className="max-h-[420px]" keyboardShouldPersistTaps="handled">
              <View className="mb-4">
                <Text className="text-gray-700 text-sm mb-1">商品名 *</Text>
                <TextInput
                  className="border border-gray-200 rounded-2xl px-3 py-2 text-gray-900"
                  placeholder="例）ギフトカード 1,000円分"
                  value={productName}
                  onChangeText={onProductNameChange}
                />
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 text-sm mb-1">説明</Text>
                <TextInput
                  className="border border-gray-200 rounded-2xl px-3 py-2 text-gray-900 h-24"
                  placeholder="商品内容や利用条件などを入力してください"
                  value={productDescription}
                  onChangeText={onProductDescriptionChange}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              <View className="mb-4">
                <Text className="text-gray-700 text-sm mb-1">価格 (ポイント) *</Text>
                <TextInput
                  className="border border-gray-200 rounded-2xl px-3 py-2 text-gray-900"
                  placeholder="例）1000"
                  value={productPrice}
                  onChangeText={onProductPriceChange}
                  keyboardType="numeric"
                />
              </View>
            </ScrollView>

            <View className="flex-row justify-end mt-4">
              <TouchableOpacity
                onPress={onClose}
                className="px-4 py-2 rounded-2xl bg-gray-100 mr-2"
                disabled={isSubmitting}
              >
                <Text className="text-gray-700 font-semibold">キャンセル</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmit}
                className="px-4 py-2 rounded-2xl bg-pink-600"
                disabled={isSubmitting}
              >
                <Text className="text-white font-semibold">
                  {isSubmitting ? '登録中...' : '登録する'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

