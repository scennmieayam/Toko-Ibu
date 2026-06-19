import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ProductCard from '../components/ProductCard';
import ScreenHeader from '../components/ScreenHeader';
import { loadProducts } from '../utils/storage';
import { sortProductsByStockPriority } from '../utils/productMeta';

export default function StokScreen({ navigation }) {
  const [products, setProducts] = useState([]);

  useFocusEffect(
    useCallback(() => {
      const fetchProducts = async () => {
        const data = await loadProducts();
        setProducts(data);
      };
      fetchProducts();
    }, [])
  );

  const filteredProducts = sortProductsByStockPriority(products);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader title="Stok Barang" subtitle="Kelola barang dan sisa stok toko" />
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="cube-outline" size={56} color="#ccc" />
            <Text style={styles.emptyText}>Belum ada barang di kategori ini</Text>
          </View>
        }
        renderItem={({ item }) => (
          <ProductCard
            namaBarang={item.namaBarang}
            harga={item.harga}
            sisaStok={item.sisaStok}
            kategori={item.kategori}
            gambar={item.gambar}
            onPress={() => {
              //edit produk
              navigation.navigate('FormProduk', { productToEdit: item });
            }}
          />
        )}
        contentContainerStyle={styles.listContainer}
      />

      {/*tombol tambah produk*/}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('FormProduk')}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  listContainer: {
    paddingBottom: 80,
    paddingTop: 8,
  },

  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    marginTop: 30,
  },
  emptyText: {
    color: '#999',
    fontSize: 16,
    marginTop: 10,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
});
