import { ChevronRight } from 'lucide-react-native';
import React from 'react';
import { Switch, Text, TouchableOpacity, View } from 'react-native';

interface MenuItemProps {
  icon: React.ReactNode;
  label: string;
  value?: string;
  isSwitch?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  onPress?: () => void;
  isLast?: boolean;
  isDestructive?: boolean;
}

export default function MenuItem({
  icon,
  label,
  value,
  isSwitch,
  switchValue,
  onSwitchChange,
  onPress,
  isLast = false,
  isDestructive = false,
}: MenuItemProps) {
  const Content = (
    <View className={`flex-row items-center justify-between py-4 px-5 ${!isLast ? 'border-b border-gray-100' : ''}`}>
      <View className="flex-row items-center">
        <View className="mr-3">
          {icon}
        </View>
        <Text className={`text-base font-medium ${isDestructive ? 'text-red-500' : 'text-gray-800'}`}>
          {label}
        </Text>
      </View>

      <View className="flex-row items-center">
        {value && (
          <Text className="text-gray-400 text-sm mr-2">{value}</Text>
        )}
        
        {isSwitch ? (
          <Switch
            value={switchValue}
            onValueChange={onSwitchChange}
            trackColor={{ false: '#d1d5db', true: '#db2777' }}
            thumbColor={'#ffffff'}
            ios_backgroundColor="#d1d5db"
          />
        ) : (
          <ChevronRight color="#d1d5db" size={20} strokeWidth={2} />
        )}
      </View>
    </View>
  );

  if (isSwitch) {
    return (
      <View className="bg-white">
        {Content}
      </View>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} className="bg-white">
      {Content}
    </TouchableOpacity>
  );
}

