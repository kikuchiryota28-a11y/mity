import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, StyleSheet } from 'react-native';

import HomeScreen from '../screens/HomeScreen';
import TimerScreen from '../screens/TimerScreen';
import SubjectsScreen from '../screens/SubjectsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { theme } from '../theme/theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TimerStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TimerMain" component={TimerScreen} />
    </Stack.Navigator>
  );
}

function TabIcon({ label, focused }) {
  return (
    <View style={styles.tabIcon}>
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#fff' },
          headerShadowVisible: false,
          headerTitleStyle: { fontSize: 18, fontWeight: '600', color: '#1E293B' },
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: '#1E293B',
          tabBarInactiveTintColor: '#94A3B8',
          tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
          tabBarItemStyle: { paddingVertical: 8 },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: 'ホーム',
            tabBarLabel: 'ホーム',
          }}
        />
        <Tab.Screen
          name="Timer"
          component={TimerStack}
          options={{
            title: 'タイマー',
            tabBarLabel: 'タイマー',
          }}
        />
        <Tab.Screen
          name="Subjects"
          component={SubjectsScreen}
          options={{
            title: '科目',
            tabBarLabel: '科目',
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            title: 'プロフィール',
            tabBarLabel: 'プロフィール',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: theme.colors.bg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
    paddingTop: 8,
    height: 64,
  },
  tabIcon: { alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 12, color: theme.colors.textFaint, fontWeight: '700' },
  tabLabelActive: { color: theme.colors.navy, fontWeight: '900' },
});
