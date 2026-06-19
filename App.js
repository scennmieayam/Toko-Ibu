import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { CartProvider } from './src/context/CartContext';

//daftar layar
import KasirScreen from './src/screens/KasirScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import StokScreen from './src/screens/StokScreen';
import FormProdukScreen from './src/screens/FormProdukScreen';
import RiwayatScreen from './src/screens/RiwayatScreen';
import LaporanScreen from './src/screens/LaporanScreen';
import ProfilScreen from './src/screens/ProfilScreen';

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
      <Stack.Screen name="FormProduk" component={FormProdukScreen} />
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

//stack navigasi profil
function MainTabs() {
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
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2563EB',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#E5E7EB',
          paddingBottom: Platform.OS === 'android' ? 24 : 18,
          paddingTop: 7,
          height: Platform.OS === 'android' ? 88 : 82,
        },
      })}
    >
      <Tab.Screen name="Kasir" component={KasirStack} />
      <Tab.Screen name="Stok" component={StokStack} />
      <Tab.Screen name="Riwayat" component={RiwayatStack} />
      <Tab.Screen name="Laporan" component={LaporanStack} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <CartProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Profil" component={ProfilScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}
