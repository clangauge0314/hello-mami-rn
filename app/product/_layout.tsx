import { Stack } from 'expo-router';

export default function ProductLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="[id]"
        options={{
          title: '商品詳細',
          headerShown: true,
        }}
      />
    </Stack>
  );
}

