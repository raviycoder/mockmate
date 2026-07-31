import React, { useEffect, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View, ActivityIndicator } from "react-native";

// Storage & Theme
import { getOnboardingComplete } from "../storage/preferences";
import { useTheme } from "../components/ui/ThemeContext";

// Navigation types
import type { RootStackParamList, TabParamList } from "./types";

// Screens
import OnboardingScreen from "../screens/OnboardingScreen";
import RoleSelectScreen from "../screens/RoleSelectScreen";
import HomeScreen from "../screens/HomeScreen";
import PracticeScreen from "../screens/PracticeScreen";
import ProfileScreen from "../screens/ProfileScreen";
import InterviewSetupScreen from "../screens/InterviewSetupScreen";
import InterviewSessionScreen from "../screens/InterviewSessionScreen";
import InterviewReviewScreen from "../screens/InterviewReviewScreen";
import InterviewHistoryScreen from "../screens/InterviewHistoryScreen";
import PremiumScreen from "../screens/PremiumScreen";

// Quiz Screens
import QuizSetupScreen from "../screens/QuizSetupScreen";
import QuizSessionScreen from "../screens/QuizSessionScreen";
import QuizResultScreen from "../screens/QuizResultScreen";
import QuizHistoryScreen from "../screens/QuizHistoryScreen";

// Hub
import TestHubScreen from "../screens/TestHubScreen";
import ProgressScreen from "../screens/ProgressScreen";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const TabNavigator: React.FC = () => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const bottomPadding = Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.background,
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 0,
        },
        headerTitleStyle: {
          fontWeight: "800",
          fontSize: 20,
          color: colors.text,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          height: tabBarHeight,
          paddingBottom: bottomPadding,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      {/* Tab 1: Home — dashboard + quick actions */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerTitle: "MockMate",
          tabBarLabel: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />

      {/* Tab 2: Test Hub */}
      <Tab.Screen
        name="TestHub"
        component={TestHubScreen}
        options={{
          headerTitle: "Test & Practice",
          tabBarLabel: "Test",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flash" size={size} color={color} />
          ),
        }}
      />

      {/* Tab 3: Profile — settings, progress, history */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerTitle: "Profile & Settings",
          tabBarLabel: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const completed = await getOnboardingComplete();
        setOnboardingComplete(completed);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    checkOnboarding();
  }, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={onboardingComplete ? "MainTabs" : "Onboarding"}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
      <Stack.Screen name="MainTabs" component={TabNavigator} />

      {/* Interview flow */}
      <Stack.Screen name="InterviewSetup" component={InterviewSetupScreen} />
      <Stack.Screen name="InterviewSession" component={InterviewSessionScreen} />
      <Stack.Screen name="InterviewReview" component={InterviewReviewScreen} />
      <Stack.Screen name="InterviewHistory" component={InterviewHistoryScreen} />

      {/* Practice topic screen (accessible from Home shortcuts) */}
      <Stack.Screen name="Practice" component={PracticeScreen} />
      <Stack.Screen name="Progress" component={ProgressScreen} />

      {/* Quiz Stack */}
      <Stack.Screen name="QuizSetup" component={QuizSetupScreen} />
      <Stack.Screen name="QuizSession" component={QuizSessionScreen} />
      <Stack.Screen name="QuizResult" component={QuizResultScreen} />
      <Stack.Screen name="QuizHistory" component={QuizHistoryScreen} />

      {/* Modal Screen */}
      <Stack.Screen
        name="PremiumPack"
        component={PremiumScreen}
        options={{
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator;
