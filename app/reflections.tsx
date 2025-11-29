import { firestore } from '@/config/firebase';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'expo-router';
import { ArrowLeft, Calendar, MoreHorizontal, PenLine, Send, Trash2, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

interface Reflection {
  id: string;
  content: string;
  type: 'gratitude' | 'reflection';
  userId: string;
  nickname: string;
  createdAt: Date;
}

export default function ReflectionsScreen() {
  const router = useRouter();
  const { user, userDocument } = useAuth();
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'gratitude' | 'reflection'>('gratitude');
  
  // 작성/수정 모달 관련 상태
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // 옵션 메뉴 모달 관련 상태
  const [isOptionsModalVisible, setIsOptionsModalVisible] = useState(false);
  const [selectedReflection, setSelectedReflection] = useState<Reflection | null>(null);

  useEffect(() => {
    const unsubscribe = firestore()
      .collection('reflections')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .onSnapshot(
        (snapshot) => {
          const list = snapshot.docs.map(doc => {
            const data = doc.data();
            return {
              id: doc.id,
              content: data.content,
              type: data.type,
              userId: data.userId,
              nickname: data.nickname || 'ユーザー', // 기본값 변경
              createdAt: data.createdAt?.toDate() || new Date(),
            } as Reflection;
          });
          setReflections(list);
          setIsLoading(false);
        },
        (error) => {
          console.error('Error fetching reflections:', error);
          setIsLoading(false);
        }
      );

    return unsubscribe;
  }, []);

  const handleOpenWriteModal = () => {
    if (!user) {
      Alert.alert('お知らせ', '投稿するにはログインが必要です');
      return;
    }
    setEditingId(null);
    setContent('');
    setIsModalVisible(true);
  };

  const handleOpenOptions = (reflection: Reflection) => {
    setSelectedReflection(reflection);
    setIsOptionsModalVisible(true);
  };

  const handleEdit = () => {
    if (!selectedReflection) return;
    setIsOptionsModalVisible(false);
    
    // 잠시 후 편집 모달 열기 (모달 겹침 방지)
    setTimeout(() => {
      setEditingId(selectedReflection.id);
      setContent(selectedReflection.content);
      setIsModalVisible(true);
    }, 300);
  };

  const handleSubmit = async () => {
    if (!user || !content.trim()) return;

    setIsSubmitting(true);
    try {
      // 닉네임 확보 로직 강화
      let nickname = userDocument?.displayName || userDocument?.username;
      
      if (!nickname) {
        // userDocument가 없거나 닉네임이 없으면 Firestore에서 직접 조회
        const userDoc = await firestore().collection('users').doc(user.uid).get();
        const userData = userDoc.data();
        nickname = userData?.displayName || userData?.username;
      }
      
      // Firestore에도 없으면 Auth 정보 사용
      if (!nickname) {
        nickname = user.displayName || (user.email ? user.email.split('@')[0] : 'ユーザー');
      }

      if (editingId) {
        // 수정
        await firestore().collection('reflections').doc(editingId).update({
          content: content.trim(),
          // 닉네임도 최신으로 업데이트할지 여부는 선택 (여기서는 유지)
        });
        Alert.alert('完了', '修正しました！');
      } else {
        // 신규 작성
        await firestore().collection('reflections').add({
          content: content.trim(),
          type: selectedTab,
          userId: user.uid,
          nickname: nickname,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });
        Alert.alert('完了', '投稿しました！');
      }
      
      setContent('');
      setIsModalVisible(false);
      setEditingId(null);
    } catch (error) {
      console.error('Error submitting reflection:', error);
      Alert.alert('エラー', '処理に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!selectedReflection) return;
    
    const id = selectedReflection.id;
    setIsOptionsModalVisible(false);

    Alert.alert(
      '削除',
      '本当に削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await firestore().collection('reflections').doc(id).delete();
              Alert.alert('完了', '削除しました');
            } catch (error) {
              console.error('Error deleting reflection:', error);
              Alert.alert('エラー', '削除に失敗しました');
            }
          },
        },
      ]
    );
  };

  const filteredReflections = reflections.filter(r => r.type === selectedTab);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diff / (1000 * 60));
    const diffHours = Math.floor(diff / (1000 * 60 * 60));
    const diffDays = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return 'たった今';
    if (diffMinutes < 60) return `${diffMinutes}分前`;
    if (diffHours < 24) return `${diffHours}時間前`;
    if (diffDays < 7) return `${diffDays}日前`;
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#db2777" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="px-6 pt-12 pb-4 bg-white border-b border-gray-200">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-4">
              <ArrowLeft color="#374151" size={24} strokeWidth={2} />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-gray-900">みんなのノート</Text>
          </View>
          <TouchableOpacity 
            className="bg-pink-100 p-3 rounded-full"
            onPress={handleOpenWriteModal}
          >
            <PenLine color="#db2777" size={20} />
          </TouchableOpacity>
        </View>

        <View className="flex-row">
          <TouchableOpacity 
            className={`flex-1 py-2 border-b-2 ${selectedTab === 'gratitude' ? 'border-pink-600' : 'border-transparent'}`}
            onPress={() => setSelectedTab('gratitude')}
          >
            <Text className={`text-center font-bold ${selectedTab === 'gratitude' ? 'text-pink-600' : 'text-gray-400'}`}>
              感謝
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            className={`flex-1 py-2 border-b-2 ${selectedTab === 'reflection' ? 'border-blue-600' : 'border-transparent'}`}
            onPress={() => setSelectedTab('reflection')}
          >
            <Text className={`text-center font-bold ${selectedTab === 'reflection' ? 'text-blue-600' : 'text-gray-400'}`}>
              反省
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">
        {filteredReflections.length === 0 ? (
          <View className="items-center justify-center py-20">
            <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Calendar color="#9ca3af" size={40} strokeWidth={1.5} />
            </View>
            <Text className="text-gray-500 text-center mb-2">投稿がありません</Text>
            <Text className="text-gray-400 text-xs text-center">
              最初の投稿を書いてみましょう！
            </Text>
          </View>
        ) : (
          <View className="pb-10">
            {filteredReflections.map((item) => (
              <View key={item.id} className="bg-white p-5 rounded-2xl mb-3 border border-gray-100 shadow-sm relative">
                <View className="flex-row justify-between items-start mb-2">
                  <View className="flex-row items-center">
                    <View className={`w-2 h-2 rounded-full mr-2 ${item.type === 'gratitude' ? 'bg-pink-500' : 'bg-blue-500'}`} />
                    <Text className="text-gray-900 font-bold text-sm">{item.nickname}</Text>
                  </View>
                  
                  <View className="flex-row items-center">
                    <Text className="text-gray-400 text-xs mr-2">{formatDate(item.createdAt)}</Text>
                    
                    {/* 본인 글일 경우 옵션 버튼 표시 */}
                    {user && user.uid === item.userId && (
                      <TouchableOpacity 
                        className="p-1"
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        onPress={() => handleOpenOptions(item)}
                      >
                        <MoreHorizontal color="#9ca3af" size={16} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                <Text className="text-gray-700 leading-5 text-base">
                  {item.content}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* 옵션 메뉴 모달 (Bottom Sheet 스타일) */}
      <Modal
        visible={isOptionsModalVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setIsOptionsModalVisible(false)}
      >
        <TouchableOpacity 
          className="flex-1 bg-black/50 justify-end"
          activeOpacity={1}
          onPress={() => setIsOptionsModalVisible(false)}
        >
          <View className="bg-white rounded-t-3xl p-6">
            <View className="items-center mb-4">
              <View className="w-12 h-1 bg-gray-300 rounded-full" />
            </View>
            <Text className="text-center text-gray-500 text-sm mb-4">オプション</Text>
            
            <TouchableOpacity 
              className="flex-row items-center py-4 border-b border-gray-100"
              onPress={handleEdit}
            >
              <View className="w-10 h-10 bg-gray-100 rounded-full items-center justify-center mr-4">
                <PenLine size={20} color="#4b5563" />
              </View>
              <Text className="text-gray-900 text-lg font-medium">編集する</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              className="flex-row items-center py-4"
              onPress={handleDelete}
            >
              <View className="w-10 h-10 bg-red-50 rounded-full items-center justify-center mr-4">
                <Trash2 size={20} color="#ef4444" />
              </View>
              <Text className="text-red-500 text-lg font-medium">削除する</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              className="mt-4 bg-gray-100 py-3 rounded-xl items-center"
              onPress={() => setIsOptionsModalVisible(false)}
            >
              <Text className="font-bold text-gray-600">キャンセル</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* 작성/수정 모달 */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end bg-black/50"
        >
          <View className="bg-white rounded-t-3xl p-6 h-3/4">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-900">
                {editingId 
                  ? '投稿を編集' 
                  : selectedTab === 'gratitude' ? '感謝の気持ちを書く' : '反省を書く'
                }
              </Text>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <X color="#9ca3af" size={24} />
              </TouchableOpacity>
            </View>

            <TextInput
              className="flex-1 bg-gray-50 rounded-2xl p-4 text-base text-gray-800 mb-4"
              placeholder={selectedTab === 'gratitude' ? "今日あった良いことや感謝したいことは？" : "今日改善したいと思ったことは？"}
              placeholderTextColor="#9ca3af"
              multiline
              textAlignVertical="top"
              value={content}
              onChangeText={setContent}
              autoFocus
            />

            <TouchableOpacity
              className={`py-4 rounded-2xl flex-row justify-center items-center ${
                !content.trim() || isSubmitting 
                  ? 'bg-gray-200' 
                  : selectedTab === 'gratitude' ? 'bg-pink-600' : 'bg-blue-600'
              }`}
              onPress={handleSubmit}
              disabled={!content.trim() || isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text className="text-white font-bold text-lg mr-2">
                    {editingId ? '更新する' : '投稿する'}
                  </Text>
                  <Send color="white" size={20} />
                </>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
