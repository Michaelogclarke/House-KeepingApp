import { Stack } from 'expo-router';
import { Colors, Typography, Borders } from '../../src/constants/theme';

export default function MealsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.fridgeEnamel },
        headerTitleStyle: { fontFamily: Typography.header, fontSize: 20, color: Colors.stroke },
        headerTintColor: Colors.stroke,
        headerShadowVisible: false,
        headerBackTitle: 'Meals',
        contentStyle: { backgroundColor: Colors.fridgeEnamel },
      }}
    />
  );
}
