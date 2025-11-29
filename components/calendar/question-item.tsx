import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  withTiming, 
  useSharedValue
} from 'react-native-reanimated';

interface QuestionItemProps {
  question: string;
  answer: string;
  earnedPoints: number;
  completedAt: Date;
  index: number;
}

export default function QuestionItem({
  question,
  answer,
  earnedPoints,
  completedAt,
  index,
}: QuestionItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const rotation = useSharedValue(0);

  const formatTime = (date: Date): string => {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    return `${ampm} ${hours12}:${String(minutes).padStart(2, '0')}`;
  };

  const toggleExpand = () => {
    const newValue = isExpanded ? 0 : 180;
    rotation.value = withTiming(newValue, { duration: 300 });
    setIsExpanded(!isExpanded);
  };

  const arrowStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  return (
    <View className="mb-3">
      <TouchableOpacity
        onPress={toggleExpand}
        activeOpacity={0.7}
        className="bg-white rounded-2xl border border-gray-100 overflow-hidden"
      >
        <View className="p-4">
          <View className="flex-row items-start justify-between mb-2">
            <View className="flex-1 mr-3">
              <View className="flex-row items-center mb-2">
                <View className="bg-purple-100 px-2 py-1 rounded-full mr-2">
                  <Text className="text-purple-700 font-bold text-xs">Q{index + 1}</Text>
                </View>
                <Text className="text-gray-500 text-xs">{formatTime(completedAt)}</Text>
              </View>
              <Text className="text-gray-800 font-semibold text-sm leading-5">
                {question}
              </Text>
            </View>
            <View className="flex-row items-center">
              <View className="bg-amber-50 px-3 py-1 rounded-full mr-2">
                <Text className="text-amber-600 font-bold text-xs">
                  +{earnedPoints}pt
                </Text>
              </View>
              <Animated.View style={arrowStyle}>
                <Text className="text-pink-500 text-lg">▼</Text>
              </Animated.View>
            </View>
          </View>
        </View>

        {isExpanded && (
          <View className="px-4 pb-4 pt-2 border-t border-gray-50">
            <View className="flex-row items-center mb-2">
              <View className="bg-pink-100 px-2 py-1 rounded-full">
                <Text className="text-pink-700 font-bold text-xs">回答</Text>
              </View>
            </View>
            <Text className="text-gray-700 text-sm leading-6 bg-gray-50 p-3 rounded-xl">
              {answer}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

