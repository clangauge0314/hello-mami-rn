import LottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';

interface LoadingScreenProps {
  onFinish: () => void;
}

export default function LoadingScreen({ onFinish }: LoadingScreenProps) {
  const animationRef = useRef<LottieView>(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: 100,
      duration: 3000,
      useNativeDriver: false,
    }).start();

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 60);

    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        onFinish();
      });
    }, 3000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [onFinish, progressAnim, fadeAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View 
      style={{ 
        flex: 1, 
        opacity: fadeAnim 
      }}
      className="justify-center items-center bg-white"
    >
      <View className="absolute inset-0 opacity-30">
        <LottieView
          ref={animationRef}
          source={require('@/assets/images/lottie/loading.json')}
          autoPlay
          loop
          style={{ width: '100%', height: '100%' }}
        />
      </View>

      <View className="items-center px-8 w-full">
        <Text className="text-6xl font-bold text-pink-600 mb-8">
          Mamilly
        </Text>
        <View className="w-full max-w-xs mb-4">
          <View className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <Animated.View
              style={{
                width: progressWidth,
                height: '100%',
                backgroundColor: '#db2777', 
                borderRadius: 9999,
              }}
            />
          </View>
        </View>
        <Text className="text-pink-600 font-semibold mb-6">
          {progress}%
        </Text>
        <Text className="text-gray-500 text-sm text-center">
          アプリを準備しています...
        </Text>
        <Text className="text-gray-400 text-xs text-center mt-2">
          素敵な体験をお届けします
        </Text>
      </View>
    </Animated.View>
  );
}
