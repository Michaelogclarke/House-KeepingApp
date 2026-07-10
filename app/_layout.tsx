import { Stack } from 'expo-router';
import { Colors, Typography, Borders } from '../src/constants/theme';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.fridgeEnamel },
        headerTitleStyle: { fontFamily: Typography.header, fontSize: 20, color: Colors.stroke },
        headerTintColor: Colors.stroke,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: Colors.fridgeEnamel },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="add-chore"
        options={{
          title: 'Add Task',
          presentation: 'modal',
          headerStyle: { backgroundColor: Colors.choreYellow },
          headerTitleStyle: { fontFamily: Typography.header, fontSize: 20, color: Colors.stroke },
        }}
      />
      <Stack.Screen
        name="add-shopping"
        options={{
          title: 'Add Item',
          presentation: 'modal',
          headerStyle: { backgroundColor: Colors.shoppingPink },
          headerTitleStyle: { fontFamily: Typography.header, fontSize: 20, color: Colors.stroke },
        }}
      />
    </Stack>
  );
}
