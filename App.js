import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Kunci ini dipertahankan agar tugas lama tetap terbaca.
const KUNCI = 'daftar-tugas';
const KATEGORI = {
  Kuliah: { emoji: '📚', warna: '#E8E3FF', aksen: '#8371D5' },
  Rumah: { emoji: '🏡', warna: '#DDF5E9', aksen: '#4D9A73' },
  Belanja: { emoji: '🛍️', warna: '#FFE8D9', aksen: '#D98758' },
  Pribadi: { emoji: '💖', warna: '#FFE4ED', aksen: '#D96F91' },
};
const TAB = [
  { id: 'beranda', emoji: '🏠', label: 'Beranda' },
  { id: 'tugas', emoji: '📝', label: 'Tugas' },
  { id: 'selesai', emoji: '🎉', label: 'Selesai' },
  { id: 'profil', emoji: '🐰', label: 'Profil' },
];

function TaskCard({ item, onToggle, onDelete, completed = false }) {
  const muncul = useRef(new Animated.Value(0)).current;
  const skala = useRef(new Animated.Value(1)).current;
  const tema = KATEGORI[item.kategori] || KATEGORI.Pribadi;

  useEffect(() => {
    Animated.spring(muncul, { toValue: 1, useNativeDriver: true, friction: 7 }).start();
  }, [muncul]);

  function tekanCentang() {
    Animated.sequence([
      Animated.spring(skala, { toValue: 1.08, useNativeDriver: true, friction: 4 }),
      Animated.spring(skala, { toValue: 1, useNativeDriver: true, friction: 4 }),
    ]).start();
    onToggle(item.id);
  }

  return (
    <Animated.View
      style={[
        styles.kartuTugas,
        { backgroundColor: tema.warna, opacity: muncul, transform: [{ translateY: muncul.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }, { scale: skala }] },
      ]}
    >
      <TouchableOpacity accessibilityRole="checkbox" accessibilityState={{ checked: item.selesai }} style={[styles.centang, item.selesai && { backgroundColor: tema.aksen, borderColor: tema.aksen }]} onPress={tekanCentang}>
        <Text style={styles.emojiCentang}>{item.selesai ? '✓' : ' '}</Text>
      </TouchableOpacity>
      <View style={styles.teksKartu}>
        <Text style={[styles.judulTugas, item.selesai && styles.teksDicoret]}>{item.judul}</Text>
        <Text style={[styles.labelKategori, { color: tema.aksen }]}>{tema.emoji} {item.kategori || 'Pribadi'}</Text>
      </View>
      <TouchableOpacity accessibilityLabel="Hapus tugas" onPress={() => onDelete(item.id)} style={styles.tombolHapus}>
        <Text style={styles.teksHapus}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function App() {
  const [teks, setTeks] = useState('');
  const [kategoriAktif, setKategoriAktif] = useState('Pribadi');
  const [filter, setFilter] = useState('Semua');
  const [halaman, setHalaman] = useState('beranda');
  const [tugas, setTugas] = useState([]);
  const [siap, setSiap] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    async function muat() {
      try {
        const data = await AsyncStorage.getItem(KUNCI);
        if (data) {
          const tersimpan = JSON.parse(data);
          if (Array.isArray(tersimpan)) {
            setTugas(tersimpan.map((item) => ({ ...item, kategori: item.kategori || 'Pribadi' })));
          }
        }
      } catch (e) {
        console.log('Gagal memuat data', e);
      }
      setSiap(true);
    }
    muat();
  }, []);

  useEffect(() => {
    if (!siap) return;
    AsyncStorage.setItem(KUNCI, JSON.stringify(tugas)).catch((e) => console.log('Gagal menyimpan data', e));
  }, [tugas, siap]);

  const selesai = tugas.filter((item) => item.selesai).length;
  const sisa = tugas.length - selesai;
  const rasio = tugas.length ? selesai / tugas.length : 0;

  useEffect(() => {
    Animated.timing(progress, { toValue: rasio, duration: 450, useNativeDriver: false }).start();
  }, [progress, rasio]);

  function tambah() {
    const bersih = teks.trim();
    if (!bersih) return;
    setTugas((sebelumnya) => [{ id: `${Date.now()}-${Math.random()}`, judul: bersih, selesai: false, kategori: kategoriAktif }, ...sebelumnya]);
    setTeks('');
  }

  function centang(id) {
    setTugas((sebelumnya) => sebelumnya.map((item) => (item.id === id ? { ...item, selesai: !item.selesai } : item)));
  }

  function hapus(id) {
    setTugas((sebelumnya) => sebelumnya.filter((item) => item.id !== id));
  }

  function hapusSemuaSelesai() {
    Alert.alert('Hapus semua tugas selesai? 🧸', 'Tindakan ini tidak bisa dibatalkan.', [
      { text: 'Nanti dulu', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => setTugas((sebelumnya) => sebelumnya.filter((item) => !item.selesai)) },
    ]);
  }

  function sapaan() {
    const jam = new Date().getHours();
    if (jam < 12) return 'Selamat pagi';
    if (jam < 18) return 'Selamat siang';
    return 'Selamat malam';
  }

  const daftarTugas = tugas.filter((item) => {
    if (halaman === 'selesai') return item.selesai;
    if (filter === 'Belum') return !item.selesai;
    if (filter === 'Selesai') return item.selesai;
    return true;
  });
  const judulHalaman = TAB.find((item) => item.id === halaman)?.label || 'Beranda';

  function judulBagian(judul, detail) {
    return (
      <View style={styles.headerBagian}>
        <Text style={styles.judul}>{judul}</Text>
        {detail ? <Text style={styles.subjudul}>{detail}</Text> : null}
      </View>
    );
  }

  function tampilkanTugas(list, kosongEmoji, kosongTeks) {
    if (!list.length) {
      return <View style={styles.kosong}><Text style={styles.emojiKosong}>{kosongEmoji}</Text><Text style={styles.teksKosong}>{kosongTeks}</Text></View>;
    }
    return list.map((item) => <TaskCard key={item.id} item={item} onToggle={centang} onDelete={hapus} completed={halaman === 'selesai'} />);
  }

  return (
    <View style={styles.layar}>
      <ExpoStatusBar style="dark" />
      <StatusBar barStyle="dark-content" backgroundColor="#FFF9F4" />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.konten} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.brandBar}><Text style={styles.brand}>🎀 little day</Text><Text style={styles.brandAksen}>☁️</Text></View>

        {halaman === 'beranda' && (
          <>
            <View style={styles.sambutan}>
              <View style={styles.sambutanTeks}><Text style={styles.sapaan}>{sapaan()},</Text><Text style={styles.nama}>si manis! 🌸</Text><Text style={styles.info}>{sisa ? `Ada ${sisa} hal kecil menanti kamu.` : 'Hari ini milikmu, jalani pelan-pelan 💕'}</Text></View>
              <Text style={styles.maskot}>🐰</Text>
            </View>
            <View style={styles.progressCard}>
              <View style={styles.progressAtas}><Text style={styles.progressJudul}>Misi hari ini ⭐</Text><Text style={styles.progressAngka}>{selesai}/{tugas.length}</Text></View>
              <View style={styles.track}><Animated.View style={[styles.isiProgress, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} /></View>
              <Text style={styles.semangat}>{tugas.length > 0 && sisa === 0 ? 'Yeay! Semua tugas beres! Kamu hebat! 🎉' : 'Sedikit demi sedikit, lama-lama jadi bukit 🌷'}</Text>
            </View>
            <View style={styles.judulBaris}><Text style={styles.judulKecil}>Yang perlu dilakukan</Text><TouchableOpacity onPress={() => setHalaman('tugas')}><Text style={styles.lihatSemua}>Lihat semua ›</Text></TouchableOpacity></View>
            {tampilkanTugas(tugas.filter((item) => !item.selesai).slice(0, 3), '🧸', 'Belum ada tugas. Yuk tambahkan satu!')}
            <TouchableOpacity style={styles.kartuMini} onPress={() => setHalaman('tugas')}><Text style={styles.kartuMiniTeks}>Tambah tugas baru</Text><Text style={styles.kartuMiniEmoji}>🍓＋</Text></TouchableOpacity>
          </>
        )}

        {halaman === 'tugas' && (
          <>
            {judulBagian('Daftar tugas 📝', `${sisa} tugas menunggu sentuhan ajaibmu`)}
            <View style={styles.formTambah}>
              <TextInput style={styles.input} value={teks} onChangeText={setTeks} placeholder="Tulis tugas kecilmu..." placeholderTextColor="#9A8D98" returnKeyType="done" onSubmitEditing={tambah} />
              <TouchableOpacity style={styles.tombolTambah} onPress={tambah}><Text style={styles.tambahEmoji}>＋</Text></TouchableOpacity>
            </View>
            <Text style={styles.labelForm}>Pilih kategori 💌</Text>
            <View style={styles.pilihanKategori}>{Object.entries(KATEGORI).map(([nama, tema]) => (
              <TouchableOpacity key={nama} onPress={() => setKategoriAktif(nama)} style={[styles.chipKategori, { backgroundColor: tema.warna }, kategoriAktif === nama && styles.chipTerpilih]}><Text style={styles.teksChip}>{tema.emoji} {nama}</Text></TouchableOpacity>
            ))}</View>
            <View style={styles.filterBar}>{['Semua', 'Belum', 'Selesai'].map((nama) => <TouchableOpacity key={nama} style={[styles.chipFilter, filter === nama && styles.filterAktif]} onPress={() => setFilter(nama)}><Text style={[styles.teksFilter, filter === nama && styles.teksFilterAktif]}>{nama}</Text></TouchableOpacity>)}</View>
            {tampilkanTugas(daftarTugas, '🐱', 'Daftarnya masih kosong. Kamu pasti bisa!')}
          </>
        )}

        {halaman === 'selesai' && (
          <>
            {judulBagian('Yeay, selesai! 🎉', `${selesai} tugas sudah kamu taklukkan`)}
            {selesai > 0 && <TouchableOpacity style={styles.hapusSemua} onPress={hapusSemuaSelesai}><Text style={styles.hapusSemuaTeks}>🧹 Hapus semua</Text></TouchableOpacity>}
            {tampilkanTugas(daftarTugas, '🌸', 'Belum ada yang selesai. Semangat, ya!')}
          </>
        )}

        {halaman === 'profil' && (
          <>
            {judulBagian('Profil mungilmu 🐰', 'Setiap langkah kecil layak dirayakan!')}
            <View style={styles.profilCard}><Text style={styles.profilMaskot}>🐰</Text><Text style={styles.profilNama}>Si Paling Rajin</Text><Text style={styles.profilSub}>Kolektor tugas dan senyum ✨</Text></View>
            <Text style={styles.judulKecil}>Statistikmu 📊</Text>
            <View style={styles.statistikBaris}><View style={[styles.statCard, { backgroundColor: '#FFE6EE' }]}><Text style={styles.statEmoji}>📝</Text><Text style={styles.statAngka}>{tugas.length}</Text><Text style={styles.statLabel}>Total tugas</Text></View><View style={[styles.statCard, { backgroundColor: '#E5F5EA' }]}><Text style={styles.statEmoji}>✅</Text><Text style={styles.statAngka}>{selesai}</Text><Text style={styles.statLabel}>Selesai</Text></View><View style={[styles.statCard, { backgroundColor: '#E9E5FF' }]}><Text style={styles.statEmoji}>🌱</Text><Text style={styles.statAngka}>{sisa}</Text><Text style={styles.statLabel}>Berproses</Text></View></View>
            <Text style={[styles.judulKecil, styles.judulLencana]}>Lencana pencapaian 🏅</Text>
            <View style={styles.lencana}><Text style={styles.lencanaEmoji}>{selesai >= 1 ? '🌟' : '⭐'}</Text><View style={styles.teksKartu}><Text style={styles.judulTugas}>Langkah Pertama</Text><Text style={styles.subLencana}>{selesai >= 1 ? 'Satu tugas selesai—keren!' : 'Selesaikan satu tugas untuk membuka'}</Text></View><Text style={styles.statusLencana}>{selesai >= 1 ? 'Terbuka' : '🔒'}</Text></View>
            <View style={styles.lencana}><Text style={styles.lencanaEmoji}>{selesai >= 5 ? '🏆' : '🎀'}</Text><View style={styles.teksKartu}><Text style={styles.judulTugas}>Bintang Rajin</Text><Text style={styles.subLencana}>{selesai >= 5 ? 'Lima tugas berhasil dituntaskan!' : `${Math.max(0, 5 - selesai)} tugas lagi untuk membuka`}</Text></View><Text style={styles.statusLencana}>{selesai >= 5 ? 'Terbuka' : '🔒'}</Text></View>
          </>
        )}
      </ScrollView>
      <View style={styles.navigasi}>{TAB.map((item) => (
        <TouchableOpacity key={item.id} style={[styles.tab, halaman === item.id && styles.tabAktif]} onPress={() => setHalaman(item.id)}>
          <Text style={styles.tabEmoji}>{item.emoji}</Text><Text style={[styles.tabLabel, halaman === item.id && styles.tabLabelAktif]}>{item.label}</Text>
        </TouchableOpacity>
      ))}</View>
      <Text accessibilityElementsHidden style={styles.hidden}>{judulHalaman}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  layar: { flex: 1, backgroundColor: '#FFF9F4' },
  scroll: { flex: 1 },
  konten: { paddingHorizontal: 22, paddingTop: 56, paddingBottom: 30 },
  brandBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 23 },
  brand: { color: '#A56E91', fontSize: 17, fontWeight: '800', letterSpacing: 0.3 },
  brandAksen: { fontSize: 22 },
  sambutan: { backgroundColor: '#FFE8EF', borderRadius: 28, padding: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 17 },
  sambutanTeks: { flex: 1 },
  sapaan: { color: '#73566B', fontSize: 17 },
  nama: { color: '#382B39', fontSize: 27, fontWeight: '800', marginTop: 2 },
  info: { color: '#735F70', fontSize: 13, marginTop: 9, lineHeight: 19 },
  maskot: { fontSize: 66, marginLeft: 7 },
  progressCard: { backgroundColor: '#E9E5FF', borderRadius: 24, padding: 19, marginBottom: 25 },
  progressAtas: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  progressJudul: { color: '#3F3656', fontSize: 16, fontWeight: '800' },
  progressAngka: { color: '#7563BD', fontWeight: '800', fontSize: 15 },
  track: { height: 12, backgroundColor: '#D4CDF7', borderRadius: 20, overflow: 'hidden' },
  isiProgress: { height: 12, backgroundColor: '#9C8BE6', borderRadius: 20 },
  semangat: { color: '#5D5274', marginTop: 11, fontSize: 13 },
  judulBaris: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  judulKecil: { color: '#382B39', fontSize: 18, fontWeight: '800', marginBottom: 12 },
  lihatSemua: { color: '#A56E91', fontSize: 13, fontWeight: '700' },
  kartuMini: { backgroundColor: '#FFF0D9', borderRadius: 22, paddingHorizontal: 18, paddingVertical: 16, marginTop: 3, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kartuMiniTeks: { color: '#73563D', fontSize: 15, fontWeight: '700' },
  kartuMiniEmoji: { fontSize: 22 },
  headerBagian: { marginBottom: 20 },
  judul: { color: '#382B39', fontSize: 27, fontWeight: '800' },
  subjudul: { color: '#806E7C', fontSize: 14, marginTop: 6 },
  formTambah: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 18 },
  input: { flex: 1, minHeight: 54, backgroundColor: '#FFFFFF', borderRadius: 19, paddingHorizontal: 17, color: '#382B39', fontSize: 15, borderWidth: 1, borderColor: '#F1E5EC', shadowColor: '#A57D91', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 2 },
  tombolTambah: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#D98CAC', alignItems: 'center', justifyContent: 'center', elevation: 3 },
  tambahEmoji: { color: '#FFFFFF', fontSize: 31, lineHeight: 34, fontWeight: '500' },
  labelForm: { color: '#5D4A59', fontWeight: '700', fontSize: 14, marginBottom: 10 },
  pilihanKategori: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chipKategori: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5, borderColor: 'transparent' },
  chipTerpilih: { borderColor: '#80619B' },
  teksChip: { color: '#4F3B4D', fontSize: 12, fontWeight: '700' },
  filterBar: { flexDirection: 'row', backgroundColor: '#F2EAF0', padding: 4, borderRadius: 22, marginBottom: 17 },
  chipFilter: { flex: 1, borderRadius: 18, alignItems: 'center', paddingVertical: 10 },
  filterAktif: { backgroundColor: '#FFFFFF', shadowColor: '#7D5B72', shadowOpacity: 0.1, shadowRadius: 5, elevation: 2 },
  teksFilter: { color: '#806E7C', fontSize: 13, fontWeight: '600' },
  teksFilterAktif: { color: '#9B5E80', fontWeight: '800' },
  kartuTugas: { flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 22, marginBottom: 11, minHeight: 75, shadowColor: '#765F70', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 7, elevation: 2 },
  centang: { width: 27, height: 27, borderRadius: 14, borderWidth: 2, borderColor: '#A78FA0', backgroundColor: '#FFFFFFAA', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  emojiCentang: { color: '#FFFFFF', fontWeight: '900', fontSize: 16 },
  teksKartu: { flex: 1 },
  judulTugas: { color: '#382B39', fontSize: 15, fontWeight: '700' },
  teksDicoret: { color: '#796D78', textDecorationLine: 'line-through' },
  labelKategori: { fontSize: 11, fontWeight: '700', marginTop: 5 },
  tombolHapus: { padding: 9, marginLeft: 4 },
  teksHapus: { color: '#A2768E', fontSize: 15, fontWeight: '800' },
  kosong: { alignItems: 'center', justifyContent: 'center', paddingVertical: 31, paddingHorizontal: 15 },
  emojiKosong: { fontSize: 43, marginBottom: 9 },
  teksKosong: { color: '#806E7C', textAlign: 'center', fontSize: 14, lineHeight: 21 },
  hapusSemua: { alignSelf: 'flex-end', backgroundColor: '#FFE4E8', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, marginTop: -7, marginBottom: 16 },
  hapusSemuaTeks: { color: '#A3546B', fontSize: 13, fontWeight: '700' },
  profilCard: { backgroundColor: '#DFF3EE', borderRadius: 26, padding: 22, alignItems: 'center', marginBottom: 24 },
  profilMaskot: { fontSize: 67, marginBottom: 6 },
  profilNama: { color: '#3E4C46', fontSize: 20, fontWeight: '800' },
  profilSub: { color: '#63756D', fontSize: 13, marginTop: 5 },
  statistikBaris: { flexDirection: 'row', gap: 9, marginBottom: 25 },
  statCard: { flex: 1, borderRadius: 20, paddingVertical: 15, alignItems: 'center' },
  statEmoji: { fontSize: 22 },
  statAngka: { color: '#382B39', fontSize: 23, fontWeight: '800', marginTop: 5 },
  statLabel: { color: '#705F6D', fontSize: 10, marginTop: 3, textAlign: 'center' },
  judulLencana: { marginBottom: 12 },
  lencana: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF0D9', borderRadius: 20, padding: 15, marginBottom: 10 },
  lencanaEmoji: { fontSize: 30, marginRight: 12 },
  subLencana: { color: '#806E7C', fontSize: 11, marginTop: 4 },
  statusLencana: { color: '#9A6882', fontSize: 11, fontWeight: '700' },
  navigasi: { flexDirection: 'row', backgroundColor: '#FFFFFF', paddingTop: 9, paddingBottom: 17, paddingHorizontal: 8, borderTopLeftRadius: 23, borderTopRightRadius: 23, shadowColor: '#6E5266', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 10 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 7, borderRadius: 17 },
  tabAktif: { backgroundColor: '#FCEBF2' },
  tabEmoji: { fontSize: 21 },
  tabLabel: { color: '#94818F', fontSize: 10, fontWeight: '600', marginTop: 3 },
  tabLabelAktif: { color: '#A65F83', fontWeight: '800' },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
