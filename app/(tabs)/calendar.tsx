import CalendarWidget from '@/components/calendar/calendar-widget';
import DateDetails from '@/components/calendar/date-details';
import { useAuth } from '@/hooks/use-auth';
import { useCalendarData } from '@/hooks/use-calendar-data';
import { useCalendarMarks } from '@/hooks/use-calendar-marks';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

export default function CalendarScreen() {
  // UTC+9 기준 현재 날짜 가져오기
  const getKSTDate = () => {
    const now = new Date();
    const kstOffset = 9 * 60 * 60 * 1000;
    const kstTime = new Date(now.getTime() + kstOffset);
    
    const year = kstTime.getUTCFullYear();
    const month = String(kstTime.getUTCMonth() + 1).padStart(2, '0');
    const day = String(kstTime.getUTCDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  };

  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getKSTDate());
  const { dailyData, isLoading } = useCalendarData(user?.uid, selectedDate);
  
  // 현재 표시 중인 월의 년도와 월 관리
  const [currentYear, setCurrentYear] = useState(() => {
    const [year] = selectedDate.split('-').map(Number);
    return year;
  });
  const [currentMonth, setCurrentMonth] = useState(() => {
    const [, month] = selectedDate.split('-').map(Number);
    return month;
  });
  
  const { dateMarks } = useCalendarMarks(user?.uid, currentYear, currentMonth);

  const handleMonthChange = (date: { year: number; month: number }) => {
    setCurrentYear(date.year);
    setCurrentMonth(date.month);
  };

  return (
    <ScrollView className="flex-1 bg-gray-50 mt-6">
      <View className="px-6 pt-12 pb-6">
        <View className="mb-6">
          <Text className="text-3xl font-bold text-gray-800 mb-2">カレンダー</Text>
          <Text className="text-gray-600">今までの記録を一目で確認してみましょう</Text>
        </View>

        <View className="mb-6">
          <CalendarWidget
            selectedDate={selectedDate}
            onDayPress={setSelectedDate}
            onMonthChange={handleMonthChange}
            dateMarks={dateMarks}
          />
        </View>

        <DateDetails
          selectedDate={selectedDate}
          dailyData={dailyData}
          isLoading={isLoading}
        />
      </View>
    </ScrollView>
  );
}

