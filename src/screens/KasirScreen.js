import React, { useState, useCallback, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView, Alert, TextInput, Platform, StatusBar, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ProductGridCard from '../components/ProductGridCard';
import EmptyState from '../components/EmptyState';
import { colors } from '../utils/theme';
import { getStoreProfile, loadProducts } from '../utils/storage';
import { useCart } from '../context/CartContext';

export default function KasirScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [storeName, setStoreName] = useState('Toko Ibu');
  const [profilePhotoUri, setProfilePhotoUri] = useState('');
  const isProcessing = useRef(false);

  //ambil cart dan fungsi dari Context (shared state)
  const { cart, totalHarga, totalItem, addToCart } = useCart();

  const formatRupiah = (angka) => {
    return 'Rp ' + angka.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  //reload produk setiap kali layar aktif
  useFocusEffect(
    useCallback(() => {
      const fetchProducts = async () => {
        const [data, profile] = await Promise.all([loadProducts(), getStoreProfile()]);
        setProducts(data);
        setStoreName(profile.name);
        setProfilePhotoUri(profile.photoUri || '');
      };
      fetchProducts();
    }, [])
  );

  const handleAddToCart = (product) => {
    // Debounce: cegah double-tap
    if (isProcessing.current) return;
    isProcessing.current = true;
    setTimeout(() => { isProcessing.current = false; }, 500);

    if (product.sisaStok <= 0) {
      Alert.alert('Stok Habis', `${product.namaBarang} sudah habis.`);
      return;
    }

    // Cek batas stok dari cart context sebelum menambah
    const existingInCart = cart.find(i => i.id === product.id);
    if (existingInCart && existingInCart.qty >= product.sisaStok) {
      Alert.alert('Maksimal Stok', `Hanya tersisa ${product.sisaStok} item.`);
      return;
    }

    addToCart(product);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      Alert.alert('Keranjang Kosong', 'Silakan pilih barang terlebih dahulu.');
      return;
    }
    navigation.navigate('Checkout');
  };

  const handleOpenProfile = () => {
    const parentNavigation = navigation.getParent?.();
    if (parentNavigation) {
      parentNavigation.navigate('Profil');
      return;
    }
    navigation.navigate('Profil');
  };

  const filteredProducts = products.filter((product) => {
    const keywordMatch = product.namaBarang.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return keywordMatch;
  });

  const todayLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  const initials = (storeName || 'TI')
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        key="kasir-products-grid-2"
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <View>
                <Text style={styles.dateText}>{todayLabel}</Text>
                <Text style={styles.storeTitle}>{storeName}</Text>
              </View>
              <TouchableOpacity
                style={styles.avatar}
                onPress={handleOpenProfile}
                activeOpacity={0.85}
              >
                {profilePhotoUri ? (
                  <Image source={{ uri: profilePhotoUri }} style={styles.avatarImage} />
                ) : (
                  <Text style={styles.avatarText}>{initials}</Text>
                )}
              </TouchableOpacity>
            </View>
            <View style={styles.searchContainer}>
              <Ionicons name="search-outline" size={20} color={colors.muted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari nama barang..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState icon="search-outline" title="Barang tidak ditemukan" subtitle="Coba pakai kata kunci lain." />
        }
        renderItem={({ item }) => {
          const cartItem = cart.find(c => c.id === item.id);
          return (
            <ProductGridCard
              product={item}
              onPress={() => handleAddToCart(item)}
              badge={cartItem ? cartItem.qty : 0}
            />
          );
        }}
        contentContainerStyle={styles.listContainer}
      />

      {totalItem > 0 ? (
        <TouchableOpacity style={styles.checkoutBar} onPress={handleCheckout} activeOpacity={0.9}>
          <View style={styles.cartSide}>
            <Ionicons name="cart-outline" size={21} color="#fff" />
            <Text style={styles.cartText}>{totalItem} barang</Text>
          </View>
          <Text style={styles.checkoutTotal}>{formatRupiah(totalHarga)}</Text>
        </TouchableOpacity>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  listContainer: {
    paddingHorizontal: 15,
    paddingBottom: 92,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 10 : 8,
  },
  gridRow: {
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  dateText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
    textTransform: 'capitalize',
  },
  storeTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '900',
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 13,
  },
  searchContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
    marginHorizontal: 8,
    color: colors.text,
  },
  checkoutBar: {
    position: 'absolute',
    bottom: 16,
    left: 25,
    right: 25,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  cartSide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartText: {
    color: '#fff',
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '900',
  },
  checkoutTotal: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 14,
  },
});
