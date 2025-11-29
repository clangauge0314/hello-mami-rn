import React from 'react';
import { Text, View } from 'react-native';

interface MenuSectionProps {
  title?: string;
  children: React.ReactNode;
}

export default function MenuSection({ title, children }: MenuSectionProps) {
  return (
    <View className="mb-6">
      {title && (
        <Text className="text-gray-500 text-xs font-bold mb-2 px-4 uppercase">
          {title}
        </Text>
      )}
      <View className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm">
        {children}
      </View>
    </View>
  );
}

