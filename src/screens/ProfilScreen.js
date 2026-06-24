import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import ScreenHeader from '../components/ScreenHeader';
import PhotoSourceMenu from '../components/PhotoSourceMenu';
import { getStoreProfile, saveStoreProfile } from '../utils/storage';
import { colors } from '../utils/theme';

export default function ProfilScreen({ navigation }) {
  const [name, setName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [address, setAddress] = useState('');
  const [photoUri, setPhotoUri] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);

  const loadProfile = async () => {
    try {
      const profile = await getStoreProfile();
      setName(profile.name);
      setBusinessType(profile.businessType);
      setAddress(profile.address);
      setPhotoUri(profile.photoUri || '');
    } catch (error) {
      Alert.alert('Error', 'Gagal mengambil profil UMKM.');
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfile();
    }, [])
  );

  const handleSave = async () => {
    if (!name.trim() || !businessType.trim() || !address.trim()) {
      Alert.alert('Form Belum Lengkap', 'Nama UMKM, jenis usaha, dan alamat wajib diisi.');
      return;
    }

    setIsSaving(true);
    try {
      await saveStoreProfile({ name, businessType, address, photoUri });
      Alert.alert('Sukses', 'Profil UMKM berhasil disimpan.');
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan profil UMKM.');
    } finally {
      setIsSaving(false);
    }
  };

  const pickImageFromGallery = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Izin Ditolak', 'Aplikasi membutuhkan izin untuk mengakses galeri.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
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
      quality: 0.6,
    });

    if (!result.canceled) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const openPhotoOptions = () => {
    setShowPhotoMenu(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Profil UMKM"
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileHero}>
          <TouchableOpacity style={styles.storeIcon} onPress={openPhotoOptions} activeOpacity={0.85}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.profileImage} />
            ) : (
              <Ionicons name="storefront-outline" size={42} color="#fff" />
            )}
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={14} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={styles.storeName} numberOfLines={1}>{name || 'Nama UMKM'}</Text>
          <Text style={styles.storeType} numberOfLines={1}>{businessType || 'Jenis usaha'}</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Nama UMKM</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: TOKO IBU"
            placeholderTextColor="#999"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Jenis Usaha</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: GROSIR SEMBAKO DAN BERAS"
            placeholderTextColor="#999"
            value={businessType}
            onChangeText={setBusinessType}
          />

          <Text style={styles.label}>Alamat Singkat</Text>
          <TextInput
            style={[styles.input, styles.addressInput]}
            placeholder="Contoh: Jl. Raya Banyuwangi"
            placeholderTextColor="#999"
            value={address}
            onChangeText={setAddress}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[styles.saveButton, isSaving && styles.disabledButton]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Ionicons name="save-outline" size={20} color="#fff" />
            <Text style={styles.saveButtonText}>{isSaving ? 'Menyimpan...' : 'Simpan Profil'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.credit}>
          <Text style={styles.creditLabel}>Developer</Text>
          <Text style={styles.creditName}>Scendy_STIKOM PGRI Banyuwangi</Text>
        </View>
      </ScrollView>

      <PhotoSourceMenu
        visible={showPhotoMenu}
        onClose={() => setShowPhotoMenu(false)}
        onPickGallery={pickImageFromGallery}
        onTakePhoto={takePhoto}
        onRemovePhoto={() => setPhotoUri('')}
        showRemove={!!photoUri}
        topOffset={190}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 14,
    paddingBottom: 28,
  },
  profileHero: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 18,
  },
  storeIcon: {
    width: 84,
    height: 84,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 2,
    overflow: 'visible',
  },
  profileImage: {
    width: 84,
    height: 84,
    borderRadius: 16,
  },
  cameraBadge: {
    position: 'absolute',
    right: -5,
    bottom: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeName: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.text,
  },
  storeType: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '700',
    marginTop: 3,
  },
  formCard: {
    backgroundColor: 'transparent',
  },
  label: {
    fontSize: 12,
    color: colors.text,
    marginBottom: 8,
    fontWeight: '900',
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    fontSize: 14,
    backgroundColor: colors.surface,
    color: colors.text,
    marginBottom: 16,
  },
  addressInput: {
    minHeight: 86,
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabledButton: {
    opacity: 0.65,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  credit: {
    alignItems: 'center',
    marginTop: 22,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 18,
  },
  creditLabel: {
    color: colors.primary,
    fontSize: 12,
  },
  creditName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
});
