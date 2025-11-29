import { Calendar, DateData, LocaleConfig } from 'react-native-calendars';
import { Text, TouchableOpacity, View } from 'react-native';

// 日本語設定
LocaleConfig.locales['jp'] = {
  monthNames: [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ],
  monthNamesShort: [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ],
  dayNames: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
  dayNamesShort: ['日', '月', '火', '水', '木', '金', '土'],
  today: '今日'
};
LocaleConfig.defaultLocale = 'jp';

interface CalendarWidgetProps {
  selectedDate: string;
  onDayPress: (date: string) => void;
  onMonthChange?: (date: { year: number; month: number }) => void;
  dateMarks?: { [key: string]: { count: number } };
}

export default function CalendarWidget({ 
  selectedDate, 
  onDayPress,
  onMonthChange,
  dateMarks = {}
}: CalendarWidgetProps) {
  const renderDay = (day: DateData | undefined) => {
    if (!day) return <View />;

    const dateString = day.dateString;
    const isSelected = dateString === selectedDate;
    const isToday = dateString === new Date().toISOString().split('T')[0];
    const count = dateMarks[dateString]?.count || 0;
    const hasData = count > 0;

    return (
      <TouchableOpacity
        onPress={() => onDayPress(dateString)}
        className="h-12 w-10 items-center justify-center"
      >
        <View
          className={`w-9 h-9 items-center justify-center rounded-full ${
            isSelected ? 'bg-pink-600' : ''
          }`}
        >
          <Text
            className={`text-sm font-medium ${
              isSelected
                ? 'text-white'
                : isToday
                ? 'text-pink-600'
                : day.marking?.disabled
                ? 'text-gray-300'
                : 'text-gray-800'
            }`}
          >
            {day.day}
          </Text>
        </View>
        {hasData && (
          <View className="absolute bottom-0">
            <Text className="text-[9px] font-bold text-pink-500">
              {count}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View className="bg-white rounded-2xl overflow-hidden border border-gray-200">
      <Calendar
        current={selectedDate}
        dayComponent={({ date, state }) => renderDay(date)}
        onMonthChange={(date) => onMonthChange?.(date)}
        theme={{
          backgroundColor: '#ffffff',
          calendarBackground: '#ffffff',
          textSectionTitleColor: '#6b7280',
          monthTextColor: '#1f2937',
          textMonthFontSize: 18,
          textMonthFontWeight: 'bold' as any,
          textDayHeaderFontSize: 11,
          arrowColor: '#db2777',
        }}
      />
    </View>
  );
}

