import { Question } from '@/types/quest';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, Modal, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { toast } from 'sonner-native';

interface QnAModalProps {
  visible: boolean;
  questionData: Question | null;
  onClose: () => void;
  onSubmit: (answer: string, questionData: Question) => Promise<{ success: boolean; error?: string }>;
  answeredCount: number;
  totalCount: number;
}

export default function QnAModal({
  visible,
  questionData,
  onClose,
  onSubmit,
  answeredCount,
  totalCount,
}: QnAModalProps) {
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!answer.trim()) {
      toast.error('答えを入力してください');
      return;
    }

    if (!questionData) {
      toast.error('質問が読み込まれていません');
      return;
    }

    setIsSubmitting(true);
    
    const result = await onSubmit(answer, questionData);
    setIsSubmitting(false);
    
    if (result.success) {
      setAnswer('');
      onClose();
    } else {
      toast.error(result.error || '送信に失敗しました');
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setAnswer('');
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/50 justify-center items-center px-6">
        <View className="w-full max-w-md rounded-3xl overflow-hidden">
          <LinearGradient
            colors={['#c084fc', '#a855f7', '#9333ea']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-6"
          >
            <View className="mb-6">
              <View className="flex-row items-center justify-between mb-2">
                <View className="flex-row items-center">
                  <Text className="text-3xl mr-2">💭</Text>
                  <Text className="text-white text-2xl font-bold">今日の質問</Text>
                </View>
              </View>
              <Text className="text-white/90 text-sm">
                質問に答えて出席しましょう
              </Text>
            </View>

            <View className="bg-white/10 backdrop-blur-lg rounded-2xl p-5 mb-4">
              <Text className="text-white text-base leading-6">
                {questionData?.question || '質問を読み込んでいます...'}
              </Text>
            </View>

            <View className="mb-4">
              <TextInput
                value={answer}
                onChangeText={setAnswer}
                placeholder="あなたの答えをここに書いてください..."
                placeholderTextColor="rgba(255,255,255,0.5)"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 text-white text-base min-h-[100px]"
                editable={!isSubmitting}
              />
            </View>

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={handleClose}
                disabled={isSubmitting}
                className="flex-1 py-4 rounded-2xl items-center bg-white/20"
              >
                <Text className="text-white font-bold text-base">
                  キャンセル
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isSubmitting || !answer.trim()}
                activeOpacity={0.8}
                className={`flex-1 py-4 rounded-2xl items-center ${
                  isSubmitting || !answer.trim() ? 'bg-white/30' : 'bg-white'
                }`}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#7e22ce" />
                ) : (
                  <Text
                    className={`font-bold text-base ${
                      !answer.trim() ? 'text-white/50' : 'text-purple-700'
                    }`}
                  >
                    答えを送信
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      </View>
    </Modal>
  );
}

