import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';

const COLORS = {
  background: '#05070B',
  surface: '#111827',
  panel: '#171E2D',
  text: '#F8FAFC',
  secondary: '#94A3B8',
  primary: '#E63946',
  accent: '#F59E0B',
  border: 'rgba(255,255,255,0.10)',
};

function PreviewCard({ title, subtitle, accent }: { title: string; subtitle: string; accent: string }) {
  return (
    <LinearGradient colors={[`${accent}18`, COLORS.surface]} style={styles.previewCard}>
      <View style={[styles.previewIcon, { backgroundColor: `${accent}22` }]}>
        <Text style={styles.previewIconText}>{title[0]}</Text>
      </View>
      <View style={styles.previewTextWrap}>
        <Text style={styles.previewTitle}>{title}</Text>
        <Text style={styles.previewSubtitle}>{subtitle}</Text>
      </View>
    </LinearGradient>
  );
}

function PreviewButton({ label, accent = COLORS.primary }: { label: string; accent?: string }) {
  return (
    <Pressable style={[styles.previewButton, { backgroundColor: accent }]}> 
      <Text style={styles.previewButtonText}>{label}</Text>
    </Pressable>
  );
}

export default function UIPreviewScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.content}>
        <LinearGradient colors={[COLORS.primary, COLORS.accent]} style={styles.hero}>
          <Text style={styles.heroTitle}>UI Preview</Text>
          <Text style={styles.heroSubtitle}>Быстрый режим для проверки экранов, карточек и кнопок прямо в VS Code.</Text>
        </LinearGradient>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Карточки</Text>
          <PreviewCard title="Категория" subtitle="Премиальная карточка с акцентом" accent={COLORS.primary} />
          <PreviewCard title="Меню" subtitle="Мягкий стеклянный стиль" accent={COLORS.accent} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Кнопки</Text>
          <View style={styles.buttonRow}>
            <PreviewButton label="Основная" />
            <PreviewButton label="Вторичная" accent={COLORS.surface} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Состояния</Text>
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>Активная вкладка</Text>
            <Text style={styles.stateText}>Подсветка и мягкое состояние при нажатии уже добавлены.</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 40, gap: 16 },
  hero: { borderRadius: 24, padding: 20, borderWidth: 1, borderColor: COLORS.border },
  heroTitle: { color: COLORS.text, fontSize: 24, fontWeight: '800' },
  heroSubtitle: { color: 'rgba(248,250,252,0.86)', marginTop: 8, lineHeight: 20 },
  section: { backgroundColor: COLORS.panel, borderRadius: 20, padding: 14, borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  previewCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, marginBottom: 10, borderWidth: 1, borderColor: COLORS.border },
  previewIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  previewIconText: { color: COLORS.text, fontWeight: '800' },
  previewTextWrap: { flex: 1 },
  previewTitle: { color: COLORS.text, fontWeight: '700' },
  previewSubtitle: { color: COLORS.secondary, marginTop: 2 },
  buttonRow: { flexDirection: 'row', gap: 10 },
  previewButton: { flex: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  previewButtonText: { color: COLORS.text, fontWeight: '700' },
  stateCard: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: COLORS.border },
  stateTitle: { color: COLORS.text, fontWeight: '700', marginBottom: 4 },
  stateText: { color: COLORS.secondary, lineHeight: 18 },
});
