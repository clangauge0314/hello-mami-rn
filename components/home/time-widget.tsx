import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

export default function TimeWidget() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    const hours24 = date.getHours();
    const ampm = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;
    const hours = String(hours12).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    const milliseconds = String(date.getMilliseconds()).padStart(3, '0');
    return { hours, minutes, seconds, milliseconds, ampm };
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    });
  };

  const time = formatTime(currentTime);

  return (
    <View className="bg-white rounded-3xl p-6 mb-6 border border-gray-100 shadow-sm">
      <View className="items-center">
        <View className="bg-pink-50 px-4 py-2 rounded-full mb-4">
          <Text className="text-gray-600 text-xs font-semibold">{formatDate(currentTime)}</Text>
        </View>
        <View className="flex-row items-baseline justify-center">
          <Text className="text-2xl font-bold text-pink-500 mr-2">
            {time.ampm}
          </Text>
          <Text className="text-6xl font-bold text-pink-600">
            {time.hours}:{time.minutes}:{time.seconds}
          </Text>
          <Text className="text-2xl font-bold text-pink-400 ml-1">
            .{time.milliseconds}
          </Text>
        </View>
        <Text className="text-gray-400 text-xs mt-3">現在の時刻</Text>
      </View>
    </View>
  );
}

