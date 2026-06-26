// App.js v4 — Stack + Bottom Tab Navigation
// الشاشة الرئيسية (SDUI) + قسم التوقعات في Tab Bar

import React, { useEffect, useRef } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import {
  useFonts,
  Tajawal_300Light, Tajawal_400Regular, Tajawal_500Medium,
  Tajawal_700Bold, Tajawal_800ExtraBold, Tajawal_900Black,
} from "@expo-google-fonts/tajawal";
import { NavigationContainer }          from "@react-navigation/native";
import { createNativeStackNavigator }   from "@react-navigation/native-stack";
import { createBottomTabNavigator }     from "@react-navigation/bottom-tabs";
import { SafeAreaProvider }             from "react-native-safe-area-context";
import { StatusBar }                    from "expo-status-bar";
import * as Notifications               from "expo-notifications";

import HomeScreen        from "./src/screens/HomeScreen";
import FullPlayerScreen  from "./src/screens/FullPlayerScreen";
import MiniPlayerScreen  from "./src/screens/MiniPlayerScreen";
import PredictionsScreen from "./src/screens/PredictionsScreen";
import { colors, fonts } from "./src/theme/colors";
import {
  initPushNotifications,
  addNotificationListeners,
} from "./src/services/notificationsService";

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

// ── Tab icon helper ───────────────────────────────────────
function TabIcon({ label, focused }) {
  const icons = { "الرئيسية": "🏟️", "التوقعات": "🏆" };
  return (
    <View style={{ alignItems: "center", gap: 2 }}>
      <Text style={{ fontSize: 20 }}>{icons[label]}</Text>
      <Text style={{
        fontSize: 10,
        fontFamily: focused ? fonts.bold : fonts.regular,
        color: focused ? colors.primary : colors.mutedForeground,
      }}>{label}</Text>
    </View>
  );
}

// ── Predictions Stack (Predictions + Leaderboard) ───────
function PredictionsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: "slide_from_bottom" }}>
      <Stack.Screen name="Predictions"  component={PredictionsScreen} />
      <Stack.Screen name="Leaderboard"  component={LeaderboardScreen} />
    </Stack.Navigator>
  );
}

// ── Home Stack (Home + FullPlayer + MiniPlayer) ───────────
function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: "slide_from_right" }}>
      <Stack.Screen name="Home"       component={HomeScreen} />
      <Stack.Screen name="FullPlayer" component={FullPlayerScreen} />
      <Stack.Screen name="MiniPlayer" component={MiniPlayerScreen} />
    </Stack.Navigator>
  );
}

// ── Main App ──────────────────────────────────────────────
export default function App() {
  const [fontsLoaded] = useFonts({
    Tajawal_300Light, Tajawal_400Regular, Tajawal_500Medium,
    Tajawal_700Bold, Tajawal_800ExtraBold, Tajawal_900Black,
  });

  const navigationRef = useRef(null);

  useEffect(() => {
    initPushNotifications();
    const removeListeners = addNotificationListeners({
      onResponse: (response) => {
        const data = response.notification.request.content.data;
        if (data?.screen && navigationRef.current)
          navigationRef.current.navigate(data.screen, data.params || {});
      },
    });
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response?.notification?.request?.content?.data?.screen) {
        const { screen, params } = response.notification.request.content.data;
        setTimeout(() => navigationRef.current?.navigate(screen, params || {}), 500);
      }
    });
    return () => removeListeners();
  }, []);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={colors.background} />
      <NavigationContainer ref={navigationRef}>
        <Tab.Navigator
          screenOptions={{
            headerShown: false,
            tabBarStyle: {
              backgroundColor: colors.card,
              borderTopColor: colors.border,
              borderTopWidth: 1,
              height: 64,
              paddingBottom: 8,
              paddingTop: 8,
            },
            tabBarShowLabel: false,
          }}
        >
          <Tab.Screen
            name="HomeTab"
            component={HomeStack}
            options={{ tabBarIcon: ({ focused }) => <TabIcon label="الرئيسية" focused={focused} /> }}
          />
          <Tab.Screen
            name="PredictionsTab"
            component={PredictionsStack}
            options={{ tabBarIcon: ({ focused }) => <TabIcon label="التوقعات" focused={focused} /> }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
