import React, { useState, useCallback, useRef } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView, Alert, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import ScreenHeader from '../components/ScreenHeader';
import ProfileHeaderButton from '../components/ProfileHeaderButton';
import { loadProducts } from '../utils/storage';
import { useCart } from '../context/CartContext';

export default function KasirScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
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
        const data = await loadProducts();
        setProducts(data);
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

  const filteredProducts = products.filter((product) => {
    const keywordMatch = product.namaBarang.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return keywordMatch;
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Kasir"
        subtitle="Cari barang, pilih jumlah, lalu bayar"
        rightAction={<ProfileHeaderButton navigation={navigation} />}
      />
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color="#777" />
            <TextInput
              style={styles.searchInput}
              placeholder="Cari nama barang..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={56} color="#ccc" />
            <Text style={styles.emptyText}>Barang tidak ditemukan</Text>
          </View>
        }
        renderItem={({ item }) => {
          // Badge sinkron dengan context cart
          const cartItem = cart.find(c => c.id === item.id);
          return (
            <ProductCard
              namaBarang={item.namaBarang}
              harga={item.harga}
              sisaStok={item.sisaStok}
              gambar={item.gambar}
              onPress={() => handleAddToCart(item)}
              badge={cartItem ? cartItem.qty : 0}
              mode="kasir"
            />
          );
        }}
        contentContainerStyle={styles.listContainer}
      />

      {/* Footer: Total & Tombol Bayar */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>Total Harga:</Text>
          <Text style={styles.totalValue}>{formatRupiah(totalHarga)}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
          <Text style={styles.checkoutBtnText}>Bayar ({totalItem} item)</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  listContainer: {
    paddingBottom: 90,
    paddingTop: 4,
  },
  searchContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 2,
    marginBottom: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 11,
    marginHorizontal: 8,
    color: '#333',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 40,
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
    marginTop: 10,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 13,
    paddingBottom: 15,
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  totalContainer: {
    flex: 1,
  },
  totalText: {
    fontSize: 13,
    color: '#666',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  checkoutBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 8,
  },
  checkoutBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
