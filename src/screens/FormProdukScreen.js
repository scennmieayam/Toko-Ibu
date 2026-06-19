import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, SafeAreaView, Alert, Image, Platform, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { upsertProduct, deleteProduct } from '../utils/storage';
import ScreenHeader from '../components/ScreenHeader';

export default function FormProdukScreen({ route, navigation }) {
  const { productToEdit } = route.params || {};

  const [namaBarang, setNamaBarang] = useState('');
  const [hargaBeli, setHargaBeli] = useState('');
  const [harga, setHarga] = useState('');
  const [sisaStok, setSisaStok] = useState('');
  const [gambar, setGambar] = useState('https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=300&q=80');

  useEffect(() => {
    if (productToEdit) {
      setNamaBarang(productToEdit.namaBarang);
      setHargaBeli((productToEdit.hargaBeli || 0).toString());
      setHarga(productToEdit.harga.toString());
      setSisaStok(productToEdit.sisaStok.toString());
      setGambar(productToEdit.gambar || '');
    }
  }, [productToEdit]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin untuk mengakses galeri.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setGambar(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin untuk mengakses kamera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setGambar(result.assets[0].uri);
  };

  const handleSave = async () => {
    if (!namaBarang.trim() || !hargaBeli || !harga || !sisaStok) {
      Alert.alert('Form Belum Lengkap', 'Harap isi semua field.');
      return;
    }

    const parsedHargaBeli = parseInt(hargaBeli, 10);
    const parsedHargaJual = parseInt(harga, 10);
    const parsedStok = parseInt(sisaStok, 10);

    if (Number.isNaN(parsedHargaBeli) || Number.isNaN(parsedHargaJual) || Number.isNaN(parsedStok)) {
      Alert.alert('Input Tidak Valid', 'Harga beli, harga jual, dan stok harus berupa angka.');
      return;
    }

    if (parsedHargaBeli >= parsedHargaJual) {
      Alert.alert('Peringatan Harga', 'Harga jual lebih rendah atau sama dengan harga beli. Kamu akan rugi!');
      // tetap lanjut simpan, hanya peringatan
    }

    try {
      const productData = {
        id: productToEdit ? productToEdit.id : Date.now().toString(),
        namaBarang: namaBarang.trim(),
        hargaBeli: parsedHargaBeli,
        hargaJual: parsedHargaJual,
        harga: parsedHargaJual,
        sisaStok: parsedStok,
        kategori: 'Lainnya',
        gambar,
      };

      // upsertProduct: langsung insert/update 1 baris di SQLite tanpa load seluruh data
      await upsertProduct(productData);

      Alert.alert('Sukses', 'Data produk berhasil disimpan.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan produk: ' + (error.message || ''));
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Hapus Barang',
      `Apakah kamu yakin ingin menghapus "${namaBarang}"?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              // deleteProduct: hapus langsung 1 baris berdasarkan ID
              await deleteProduct(productToEdit.id);
              Alert.alert('Sukses', 'Barang berhasil dihapus.', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'Gagal menghapus produk: ' + (error.message || ''));
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title={productToEdit ? 'Edit Produk' : 'Tambah Produk'}
        subtitle="Isi harga modal, harga jual, dan stok"
        onBack={() => navigation.goBack()}
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
          <Text style={styles.label}>Nama Barang</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Sabun Mandi"
            placeholderTextColor="#999"
            value={namaBarang}
            onChangeText={setNamaBarang}
          />

          <Text style={styles.label}>Harga Beli / Modal (Rp)</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 4000"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={hargaBeli}
            onChangeText={setHargaBeli}
          />

          <Text style={styles.label}>Harga Jual (Rp)</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 5000"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={harga}
            onChangeText={setHarga}
          />

          <Text style={styles.label}>Sisa Stok</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 100"
            placeholderTextColor="#999"
            keyboardType="numeric"
            value={sisaStok}
            onChangeText={setSisaStok}
          />

          <Text style={styles.label}>Gambar Produk</Text>
          <View style={styles.imageButtonsRow}>
            <TouchableOpacity style={[styles.imagePickerBtn, { flex: 1, marginRight: 6 }]} onPress={takePhoto}>
              <Text style={styles.imagePickerText}>Kamera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.imagePickerBtn, { flex: 1, marginLeft: 6 }]} onPress={pickImage}>
              <Text style={styles.imagePickerText}>Galeri</Text>
            </TouchableOpacity>
          </View>

          {gambar ? (
            <Image source={{ uri: gambar }} style={styles.previewImage} />
          ) : null}

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Simpan Produk</Text>
          </TouchableOpacity>

          {productToEdit && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Text style={styles.deleteBtnText}>Hapus Produk</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9FC',
  },
  formContainer: {
    padding: 20,
    backgroundColor: '#fff',
    margin: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  label: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
    color: '#000',
    marginBottom: 16,
  },
  imageButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 0,
  },
  imagePickerBtn: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#64B5F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  imagePickerText: {
    color: '#1976D2',
    fontWeight: 'bold',
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 16,
  },
  saveBtn: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteBtn: {
    backgroundColor: '#F44336',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  deleteBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
