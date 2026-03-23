import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#4f46e5',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: { paddingBottom: 8, height: 60 },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="feed"
        options={{
          title: 'Feed',
          tabBarIcon: ({ color }: { color: string }) => (
            <Text style={{ color, fontSize: 22 }}>{'\u{1F4DA}'}</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Review',
          tabBarIcon: ({ color }: { color: string }) => (
            <Text style={{ color, fontSize: 22 }}>{'\u{1F504}'}</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: 'Library',
          tabBarIcon: ({ color }: { color: string }) => (
            <Text style={{ color, fontSize: 22 }}>{'\u{1F4CB}'}</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }: { color: string }) => (
            <Text style={{ color, fontSize: 22 }}>{'\u{1F464}'}</Text>
          ),
        }}
      />
    </Tabs>
  );
}
