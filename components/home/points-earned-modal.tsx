import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Modal, Text, View, Animated } from 'react-native';

interface PointsEarnedModalProps {
  visible: boolean;
  points: number;
  onClose: () => void;
}

export default function PointsEarnedModal({
  visible,
  points,
  onClose,
}: PointsEarnedModalProps) {
  const [scaleAnim] = useState(new Animated.Value(0));
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      // 애니메이션 시작
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();

      // 4초 후 자동 닫기
      const timer = setTimeout(() => {
        handleClose();
      }, 4000);

      return () => clearTimeout(timer);
    } else {
      // 모달 닫을 때 애니메이션 리셋
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose();
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View 
        style={{ opacity: fadeAnim }}
        className="flex-1 bg-black/50 justify-center items-center px-6"
      >
        <Animated.View
          style={{
            transform: [{ scale: scaleAnim }],
          }}
          className="w-full max-w-sm"
        >
          <View className="rounded-3xl overflow-hidden">
            <LinearGradient
              colors={['#fbbf24', '#f59e0b', '#d97706']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              className="p-8 items-center"
            >
              <Text className="text-6xl mb-4">🎉</Text>
              
              <View className="bg-white/20 backdrop-blur-lg rounded-2xl px-8 py-4 mb-4">
                <Text className="text-white text-5xl font-bold text-center">
                  +{points}
                </Text>
              </View>
              
              <Text className="text-white text-2xl font-bold mb-2">
                ポイント獲得！
              </Text>
              
              <Text className="text-amber-100 text-sm text-center">
                質問に答えてくれてありがとう！
              </Text>
            </LinearGradient>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

