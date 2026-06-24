import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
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
import PhotoSourceMenu from '../components/PhotoSourceMenu';
import { saveStoreProfile, setOnboardingCompleted } from '../utils/storage';
import { colors } from '../utils/theme';

export default function OnboardingScreen({ onFinish }) {
  const [currentStep, setCurrentStep] = useState(0); // 0 = Landing, 1 = Setup
  const [name, setName] = useState('');
  const [businessType, setBusinessType] = useState('GROSIR SEMBAKO DAN BERAS');
  const [address, setAddress] = useState('');
  const [photoUri, setPhotoUri] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);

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

  const handleStart = async () => {
    if (!name.trim() || !businessType.trim() || !address.trim()) {
      Alert.alert('Profil Belum Lengkap', 'Nama UMKM, jenis usaha, dan alamat wajib diisi.');
      return;
    }

    setIsSaving(true);
    try {
      await saveStoreProfile({
        name,
        businessType,
        address,
        photoUri,
      });
      await setOnboardingCompleted();
      onFinish?.();
    } catch (error) {
      Alert.alert('Error', 'Gagal menyimpan profil awal.');
    } finally {
      setIsSaving(false);
    }
  };

  const renderPhoneMockup = () => (
    <View style={styles.heroContainer}>
      <View style={styles.phoneFrame}>
        <View style={styles.phoneNotch} />
        
        <View style={styles.mockupHeader}>
          <Text style={styles.mockupDate}>Kamis, 19 Juni 2026</Text>
          <Text style={styles.mockupStoreName}>Toko Ibu Sari</Text>
          <View style={styles.mockupSearchBar} />
        </View>

        <View style={styles.mockupGrid}>
          <View style={styles.mockupCard}>
             <View style={[styles.mockupIcon, { backgroundColor: '#FDE68A' }]} />
             <Text style={styles.mockupItemName}>Beras Rojolele</Text>
             <Text style={styles.mockupItemPrice}>Rp 68.000</Text>
          </View>
          <View style={styles.mockupCard}>
             <View style={[styles.mockupIcon, { backgroundColor: '#BAE6FD' }]} />
             <Text style={styles.mockupItemName}>Minyak Goreng</Text>
             <Text style={styles.mockupItemPrice}>Rp 18.000</Text>
          </View>
          <View style={styles.mockupCard}>
             <View style={[styles.mockupIcon, { backgroundColor: '#FED7AA' }]} />
             <Text style={styles.mockupItemName}>Gula Pasir</Text>
             <Text style={styles.mockupItemPrice}>Rp 15.000</Text>
          </View>
          <View style={styles.mockupCard}>
             <View style={[styles.mockupIcon, { backgroundColor: '#FECACA' }]} />
             <Text style={styles.mockupItemName}>Indomie Goreng</Text>
             <Text style={styles.mockupItemPrice}>Rp 3.500</Text>
          </View>
        </View>

        <View style={styles.mockupBottomBar}>
           <View style={styles.mockupCart}>
             <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
               <View style={styles.mockupCartDot} />
               <Text style={styles.mockupCartText}>3 barang</Text>
             </View>
             <Text style={styles.mockupCartTotal}>Rp 101.000</Text>
           </View>
           <View style={styles.mockupNav}>
              <Ionicons name="cart" size={14} color="#1E40AF" />
              <Ionicons name="cube-outline" size={14} color="#CBD5E1" />
              <Ionicons name="time-outline" size={14} color="#CBD5E1" />
              <Ionicons name="bar-chart-outline" size={14} color="#CBD5E1" />
           </View>
        </View>
      </View>

      <View style={styles.floatingBadgeLeft}>
        <Text style={styles.badgeLeftTitle}>24 Transaksi</Text>
        <Text style={styles.badgeLeftSub}>Hari ini</Text>
      </View>

      <View style={styles.floatingBadgeRight}>
        <View style={styles.badgeRightIconWrap}>
          <Ionicons name="trending-up" size={16} color="#1E40AF" />
        </View>
        <View>
          <Text style={styles.badgeRightTitle}>+12%</Text>
          <Text style={styles.badgeRightSub}>Dibanding kemarin</Text>
        </View>
      </View>
    </View>
  );

  const renderFeaturesRow = () => (
    <View style={styles.featuresRow}>
      <View style={styles.featureCard}>
        <View style={styles.featureIconContainer}>
          <Ionicons name="cart" size={18} color="#fff" />
        </View>
        <Text style={styles.featureTitle}>Catat Penjualan</Text>
        <Text style={styles.featureSub}>Kasir cepat & akurat</Text>
      </View>
      <View style={styles.featureCard}>
        <View style={styles.featureIconContainer}>
          <Ionicons name="cube" size={18} color="#fff" />
        </View>
        <Text style={styles.featureTitle}>Pantau Stok</Text>
        <Text style={styles.featureSub}>Tidak kehabisan barang</Text>
      </View>
      <View style={styles.featureCard}>
        <View style={styles.featureIconContainer}>
          <Ionicons name="bar-chart" size={18} color="#fff" />
        </View>
        <Text style={styles.featureTitle}>Laporan Otomatis</Text>
        <Text style={styles.featureSub}>Laba terlihat setiap hari</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          
          {currentStep === 0 && (
            <View style={styles.landingContainer}>
              <View style={styles.titleContainer}>
                <Text style={styles.titleDark}>Kelola Toko</Text>
                <Text style={styles.titleBlue}>Lebih Mudah</Text>
                <Text style={styles.subtitleText}>
                  Catat penjualan, stok barang, dan keuntungan toko secara praktis dalam satu aplikasi.
                </Text>
              </View>

              {renderPhoneMockup()}
              
              {renderFeaturesRow()}

              <TouchableOpacity style={styles.mainButton} onPress={() => setCurrentStep(1)} activeOpacity={0.86}>
                <Text style={styles.mainButtonText}>Mulai Sekarang</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          {currentStep === 1 && (
            <View style={styles.setupContainer}>
              <View style={styles.setupHeader}>
                <TouchableOpacity onPress={() => setCurrentStep(0)} style={styles.backButton}>
                  <Ionicons name="arrow-back" size={22} color={colors.text} />
                </TouchableOpacity>
                <Text style={styles.setupHeaderText}>Persiapan</Text>
                <View style={{ width: 40 }} />
              </View>

              <View style={styles.stepContainer}>
                <Text style={styles.stepTitle}>Profil Toko Anda</Text>
                <Text style={styles.stepSubtitle}>
                  Data profil ini akan ditampilkan sebagai informasi header pada struk pembelian pelanggan.
                </Text>

                <TouchableOpacity style={styles.photoBox} onPress={openPhotoOptions} activeOpacity={0.86}>
                  {photoUri ? (
                    <Image source={{ uri: photoUri }} style={styles.photo} />
                  ) : (
                    <View style={styles.photoEmpty}>
                      <Ionicons name="camera-outline" size={30} color={colors.primary} />
                      <Text style={styles.photoText}>Logo Toko</Text>
                    </View>
                  )}
                  <View style={styles.cameraBadge}>
                    <Ionicons name="camera" size={14} color="#fff" />
                  </View>
                </TouchableOpacity>

                <View style={styles.form}>
                  <Text style={styles.label}>Nama UMKM / Toko</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Contoh: Toko Ibu Sari"
                    placeholderTextColor={colors.muted}
                    value={name}
                    onChangeText={setName}
                  />

                  <Text style={styles.label}>Jenis Usaha</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Contoh: Grosir Sembako dan Beras"
                    placeholderTextColor={colors.muted}
                    value={businessType}
                    onChangeText={setBusinessType}
                  />

                  <Text style={styles.label}>Alamat Singkat</Text>
                  <TextInput
                    style={[styles.input, styles.addressInput]}
                    placeholder="Contoh: Jl. Merdeka No. 12, Banyuwangi"
                    placeholderTextColor={colors.muted}
                    value={address}
                    onChangeText={setAddress}
                    multiline
                    textAlignVertical="top"
                  />

                  <TouchableOpacity
                    style={[styles.startButton, isSaving && styles.disabledButton]}
                    onPress={handleStart}
                    disabled={isSaving}
                    activeOpacity={0.86}
                  >
                    <Text style={styles.startButtonText}>
                      {isSaving ? 'Menyimpan...' : 'Selesai & Buka Aplikasi'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.note}>Info profil dapat diubah kembali kapan saja pada menu Profil.</Text>
              </View>
            </View>
          )}

        </ScrollView>

        <PhotoSourceMenu
          visible={showPhotoMenu}
          onClose={() => setShowPhotoMenu(false)}
          onPickGallery={pickImageFromGallery}
          onTakePhoto={takePhoto}
          onRemovePhoto={() => setPhotoUri('')}
          showRemove={!!photoUri}
          topOffset={Platform.OS === 'ios' ? 310 : 250}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff', // Latar belakang putih bersih sesuai referensi
  },
  keyboard: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  // Landing Step Styles
  landingContainer: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
  },
  titleContainer: {
    marginBottom: 5,
  },
  titleDark: {
    fontSize: 34,
    fontWeight: '900',
    color: '#0F172A',
  },
  titleBlue: {
    fontSize: 34,
    fontWeight: '900',
    color: '#1E40AF',
    marginTop: -4,
  },
  subtitleText: {
    fontSize: 15,
    color: '#64748B',
    lineHeight: 22,
    marginTop: 12,
    fontWeight: '500',
  },
  heroContainer: {
    alignItems: 'center',
    marginVertical: 35,
    position: 'relative',
    height: 350,
    justifyContent: 'center',
  },
  phoneFrame: {
    width: 175,
    height: 350,
    borderRadius: 28,
    borderWidth: 6,
    borderColor: '#1E293B',
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
    position: 'relative',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
  },
  phoneNotch: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 60,
    height: 16,
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    zIndex: 10,
  },
  mockupHeader: {
    paddingHorizontal: 12,
    paddingTop: 24,
    paddingBottom: 10,
    backgroundColor: '#fff',
  },
  mockupDate: { fontSize: 7, color: '#94A3B8', fontWeight: 'bold' },
  mockupStoreName: { fontSize: 13, color: '#0F172A', fontWeight: '900', marginTop: 2 },
  mockupSearchBar: { height: 12, backgroundColor: '#F1F5F9', borderRadius: 6, marginTop: 8 },
  mockupGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    justifyContent: 'space-between',
  },
  mockupCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  mockupIcon: { width: 24, height: 24, borderRadius: 6, marginBottom: 6 },
  mockupItemName: { fontSize: 6.5, fontWeight: 'bold', color: '#334155', textAlign: 'center' },
  mockupItemPrice: { fontSize: 6.5, fontWeight: 'bold', color: '#1E40AF', marginTop: 2 },
  mockupBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#F1F5F9',
    paddingBottom: 8,
  },
  mockupCart: {
    backgroundColor: '#1E40AF',
    margin: 8,
    padding: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mockupCartDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#93C5FD' },
  mockupCartText: { fontSize: 7, color: '#fff', marginLeft: 4 },
  mockupCartTotal: { fontSize: 7, color: '#fff', fontWeight: 'bold' },
  mockupNav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 4,
  },
  floatingBadgeLeft: {
    position: 'absolute',
    left: 5,
    top: 90,
    backgroundColor: '#1E40AF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    elevation: 6,
    shadowColor: '#1E40AF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  badgeLeftTitle: { color: '#fff', fontSize: 13, fontWeight: '900' },
  badgeLeftSub: { color: '#93C5FD', fontSize: 11, fontWeight: '600', marginTop: 2 },
  floatingBadgeRight: {
    position: 'absolute',
    right: 5,
    bottom: 50,
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  badgeRightIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  badgeRightTitle: { color: '#0F172A', fontSize: 14, fontWeight: '900' },
  badgeRightSub: { color: '#64748B', fontSize: 10, fontWeight: '600' },
  featuresRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    gap: 10,
  },
  featureCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  featureIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1E40AF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 11,
    fontWeight: '900',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 4,
  },
  featureSub: {
    fontSize: 9,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 13,
  },
  mainButton: {
    backgroundColor: '#1E40AF',
    borderRadius: 16,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#1E40AF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  mainButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '900',
  },

  // Setup Step Styles
  setupContainer: {
    flex: 1,
  },
  setupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 20 : 10,
    height: 60,
  },
  setupHeaderText: {
    fontSize: 16,
    fontWeight: '900',
    color: colors.text,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  stepContainer: {
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 10,
  },
  stepTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
  },
  stepSubtitle: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
    lineHeight: 21,
  },
  photoBox: {
    width: 90,
    height: 90,
    borderRadius: 18,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    width: '100%',
    height: '100%',
    borderRadius: 18,
  },
  photoEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '900',
    marginTop: 6,
  },
  cameraBadge: {
    position: 'absolute',
    right: -6,
    bottom: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    width: '100%',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  label: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    padding: 12,
    marginBottom: 14,
  },
  addressInput: {
    minHeight: 80,
  },
  startButton: {
    backgroundColor: '#1E40AF',
    borderRadius: 12,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  disabledButton: {
    opacity: 0.65,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },
  note: {
    color: colors.muted,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 16,
    lineHeight: 18,
  },
});
