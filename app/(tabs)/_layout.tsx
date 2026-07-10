import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, FredokaOne_400Regular } from '@expo-google-fonts/fredoka-one';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker';
import { Colors, Typography, Borders } from '../../src/constants/theme';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

function TabIcon({ name, focused }: { name: IoniconName; focused: boolean }) {
  return (
    <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
      <Ionicons
        name={focused ? name : (`${name}-outline` as IoniconName)}
        size={22}
        color={Colors.stroke}
      />
    </View>
  );
}

export default function TabsLayout() {
  const [fontsLoaded] = useFonts({
    FredokaOne_400Regular,
    PermanentMarker_400Regular,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.stroke} />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarActiveTintColor: Colors.stroke,
        tabBarInactiveTintColor: '#AAAAAA',
        tabBarItemStyle: styles.tabItem,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        headerShadowVisible: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Tasks',
          tabBarIcon: ({ focused }) => <TabIcon name="checkmark-circle" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="shopping"
        options={{
          title: 'Shopping',
          tabBarIcon: ({ focused }) => <TabIcon name="cart" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="projects"
        options={{
          title: 'Projects',
          tabBarIcon: ({ focused }) => <TabIcon name="hammer" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="meals"
        options={{
          title: 'Meals',
          tabBarIcon: ({ focused }) => <TabIcon name="restaurant" focused={focused} />,
          headerShown: false,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: Colors.fridgeEnamel,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBar: {
    backgroundColor: Colors.fridgeEnamel,
    borderTopWidth: Borders.width,
    borderTopColor: Colors.stroke,
    height: 72,
    paddingBottom: 10,
    paddingTop: 6,
  },
  tabItem: { paddingTop: 4 },
  tabLabel: {
    fontFamily: Typography.header,
    fontSize: 12,
    marginTop: 2,
  },
  iconWrap: {
    width: 44,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: Colors.choreYellow,
    borderWidth: 2,
    borderColor: Colors.stroke,
    shadowColor: Colors.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 3,
  },
  header: {
    backgroundColor: Colors.fridgeEnamel,
    borderBottomWidth: Borders.width,
    borderBottomColor: Colors.stroke,
  },
  headerTitle: {
    fontFamily: Typography.header,
    fontSize: 22,
    color: Colors.stroke,
  },
});
