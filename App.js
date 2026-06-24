import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CartProvider } from './src/context/CartContext';

//daftar layar
import KasirScreen from './src/screens/KasirScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import StokScreen from './src/screens/StokScreen';

import RiwayatScreen from './src/screens/RiwayatScreen';
import LaporanScreen from './src/screens/LaporanScreen';
import ProfilScreen from './src/screens/ProfilScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { colors } from './src/utils/theme';
import { isOnboardingCompleted } from './src/utils/storage';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

//stack navigasi kasir
function KasirStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="KasirMain" component={KasirScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
    </Stack.Navigator>
  );
}

//stack navigasi stok
function StokStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="StokMain" component={StokScreen} />
    </Stack.Navigator>
  );
}

//stack navigasi riwayat
function RiwayatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="RiwayatMain" component={RiwayatScreen} />
    </Stack.Navigator>
  );
}

//stack navigasi laporan
function LaporanStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LaporanMain" component={LaporanScreen} />
    </Stack.Navigator>
  );
}

function ProfilStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfilMain" component={ProfilScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, Platform.OS === 'android' ? 16 : 12);
  const tabBarHeight = 58 + bottomInset;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Kasir') {
            iconName = focused ? 'calculator' : 'calculator-outline';
          } else if (route.name === 'Stok') {
            iconName = focused ? 'cube' : 'cube-outline';
          } else if (route.name === 'Riwayat') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (route.name === 'Laporan') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          } else if (route.name === 'Profil') {
            iconName = focused ? 'person-circle' : 'person-circle-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.primaryDark,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginTop: 1,
        },
        tabBarItemStyle: {
          paddingTop: 4,
        },
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: colors.border,
          paddingBottom: bottomInset,
          paddingTop: 6,
          height: tabBarHeight,
        },
      })}
    >
      <Tab.Screen name="Kasir" component={KasirStack} />
      <Tab.Screen name="Stok" component={StokStack} />
      <Tab.Screen name="Riwayat" component={RiwayatStack} />
      <Tab.Screen name="Laporan" component={LaporanStack} />
      <Tab.Screen name="Profil" component={ProfilStack} />
    </Tab.Navigator>
  );
}

function LoadingScreen() {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [pulse]);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.05],
  });

  const opacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.72, 1],
  });

  return (
    <View style={styles.loadingContainer}>
      <Animated.Text style={[styles.loadingTitle, { opacity, transform: [{ scale }] }]}>TokoIbu</Animated.Text>
      <Text style={styles.loadingSubtitle}>Aplikasi Penjualan Sembako</Text>
      <View style={styles.loadingDots}>
        <Animated.View style={[styles.loadingDot, { opacity }]} />
        <Animated.View style={[styles.loadingDot, styles.loadingDotMiddle]} />
        <Animated.View style={[styles.loadingDot, { opacity }]} />
      </View>
    </View>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const prepareApp = async () => {
      try {
        const [completed] = await Promise.all([
          isOnboardingCompleted(),
          new Promise((resolve) => setTimeout(resolve, 1200)),
        ]);

        if (isMounted) {
          setHasCompletedOnboarding(completed);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    prepareApp();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <SafeAreaProvider>
      <CartProvider>
        {hasCompletedOnboarding ? (
          <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="MainTabs" component={MainTabs} />
            </Stack.Navigator>
          </NavigationContainer>
        ) : (
          <OnboardingScreen onFinish={() => setHasCompletedOnboarding(true)} />
        )}
      </CartProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  loadingTitle: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  loadingSubtitle: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
  loadingDots: {
    flexDirection: 'row',
    marginTop: 22,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  loadingDotMiddle: {
    marginHorizontal: 7,
    opacity: 0.45,
  },
})
