import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path, Rect, Circle, Line } from 'react-native-svg';
import { Alert, Animated, Image, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Dock from './components/ui/Dock';

type ScreenName = 'Auth' | 'Login' | 'Main' | 'Home' | 'ProductList' | 'ProductDetail' | 'Cart' | 'Checkout' | 'Profile' | 'TopUp' | 'Levels' | 'Orders' | 'AdminProductAdd' | 'Admin' | 'Settings';
type ScreenState = { name: ScreenName; params?: any };

type MainTab = 'catalog' | 'cart' | 'profile';

type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  packPrice?: number;
  badge: string;
  category: string;
  accent: string;
  note: string;
  volume?: string;
  image?: string;
};

type CartItem = Product & { qty: number };

type OrderItem = {
  id: string;
  number: string;
  date: string;
  total: number;
  status: 'processing' | 'sent' | 'delivered';
  track?: string;
};

type TopUpRequest = {
  id: string;
  user_id: string;
  user_email?: string;
  user_name?: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

const COLORS = {
  background: '#060606',
  surface: '#101010',
  panel: '#151515',
  text: '#FFF7ED',
  secondary: '#FFB48A',
  primary: '#FF6B1A',
  accent: '#FF3D00',
  success: '#48D597',
  warning: '#FF9F43',
  border: 'rgba(255,107,26,0.25)',
  glow: 'rgba(255,61,0,0.22)',
  highlight: '#FFD7B7',
  shell: '#080808',
};

const SUPABASE_URL = (Constants.expoConfig?.extra as any)?.supabaseUrl || 'https://qlhccjufofrfxxfcigpv.supabase.co';
const SUPABASE_ANON_KEY = (Constants.expoConfig?.extra as any)?.supabaseKey || 'sb_publishable_2ASt7EX2tpHQEAl3A679zg_lfVsDvdQ';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storage: AsyncStorage as any,
  },
});

const pods: Product[] = [
  { id: 'pod-1', name: 'Morsik X1', brand: 'Morsik', price: 890, packPrice: 17800, badge: 'В наличии', category: 'Pod-системы', accent: 'Неон', note: 'Премиальный вкус и быстрая зарядка' },
  { id: 'pod-2', name: 'Nova Pro', brand: 'Nova', price: 760, packPrice: 15200, badge: 'Под заказ', category: 'Pod-системы', accent: 'Хит', note: 'Оптимум для оптовых закупок' },
];

const consumables: Product[] = [
  { id: 'con-1', name: 'Картридж 2 мл', brand: 'Morsik', price: 230, packPrice: 4600, badge: 'В наличии', category: 'Расходники', accent: 'Партия', note: 'Насыщенный вкус', volume: '2 мл' },
  { id: 'con-2', name: 'Жидкость 30 мл', brand: 'Pure', price: 420, packPrice: 8400, badge: 'В наличии', category: 'Расходники', accent: 'Легко', note: 'Базовые вкусы', volume: '30 мл' },
];

const snus: Product[] = [
  { id: 'snus-1', name: 'Strong Mint', brand: 'Kopenhagen', price: 340, packPrice: 6800, badge: 'В наличии', category: 'Снюс', accent: 'Крепкий', note: 'Банка 20 г' },
  { id: 'snus-2', name: 'Berry Mix', brand: 'Lyft', price: 310, packPrice: 6200, badge: 'Под заказ', category: 'Снюс', accent: 'Легкий', note: 'Банка 16 г' },
];

const initialProducts: Product[] = [
  { id: 'pod-1', name: 'Morsik X1', brand: 'Morsik', price: 890, packPrice: 17800, badge: 'В наличии', category: 'Pod-системы', accent: 'Неон', note: 'Премиальный вкус и быстрая зарядка', image: 'https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60' },
  { id: 'pod-2', name: 'Nova Pro', brand: 'Nova', price: 760, packPrice: 15200, badge: 'Под заказ', category: 'Pod-системы', accent: 'Хит', note: 'Оптимум для оптовых закупок', image: 'https://images.unsplash.com/photo-1588436706487-9d55d73a39e3?auto=format&fit=crop&w=500&q=60' },
  { id: 'cons-1', name: 'Картридж 2 мл', brand: 'Morsik', price: 230, packPrice: 4600, badge: 'В наличии', category: 'Расходники', accent: 'Партия', note: 'Насыщенный вкус', volume: '2 мл', image: 'https://images.unsplash.com/photo-1612874747011-86b14515f68d?auto=format&fit=crop&w=500&q=60' },
  { id: 'cons-2', name: 'Жидкость 30 мл', brand: 'Pure', price: 420, packPrice: 8400, badge: 'В наличии', category: 'Расходники', accent: 'Легко', note: 'Базовые вкусы', volume: '30 мл', image: 'https://images.unsplash.com/photo-1572001258640-3c2453b37db0?auto=format&fit=crop&w=500&q=60' },
  { id: 'snus-1', name: 'Strong Mint', brand: 'Kopenhagen', price: 340, packPrice: 6800, badge: 'В наличии', category: 'Снюс', accent: 'Крепкий', note: 'Банка 20 г', image: 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=500&q=60' },
  { id: 'snus-2', name: 'Berry Mix', brand: 'Lyft', price: 310, packPrice: 6200, badge: 'Под заказ', category: 'Снюс', accent: 'Легкий', note: 'Банка 16 г', image: 'https://images.unsplash.com/photo-1495121605193-b116b5b9c18b?auto=format&fit=crop&w=500&q=60' },
  { id: 'dis-1', name: 'Glow 800', brand: 'Glow', price: 950, packPrice: 19000, badge: 'В наличии', category: 'Одноразовые сигареты', accent: 'Мята', note: '800 затяжек', image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=500&q=60' },
  { id: 'dis-2', name: 'Lime X', brand: 'Lime', price: 880, packPrice: 17600, badge: 'В наличии', category: 'Одноразовые сигареты', accent: 'Лайм', note: '700 затяжек', image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=500&q=60' },
];

const productCategories = ['Pod-системы', 'Расходники', 'Снюс', 'Одноразовые сигареты'];

const getValidCategory = (value: string) => {
  const normalized = value?.trim();
  return productCategories.includes(normalized as (typeof productCategories)[number]) ? normalized : productCategories[0];
};

const categoryMeta: Record<string, { subtitle: string; accent: string; icon: string }> = {
  'Pod-системы': { subtitle: 'Оптовые поставки', accent: COLORS.primary, icon: 'phone' },
  'Расходники': { subtitle: 'Расходные материалы', accent: COLORS.accent, icon: 'cube' },
  'Снюс': { subtitle: 'Широкий ассортимент', accent: COLORS.primary, icon: 'flash' },
  'Одноразовые сигареты': { subtitle: 'Большой выбор вкусов', accent: COLORS.accent, icon: 'battery' },
};

const defaultCategoryOrder = [...productCategories];

const LinearGradient = ({ children, style, colors: _colors, start: _start, end: _end }: { children: React.ReactNode; style?: any; colors?: string[]; start?: { x: number; y: number }; end?: { x: number; y: number } }) => <View style={style}>{children}</View>;

function FadeScreen({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={style}>{children}</View>;
}

function ScaleButton({ children, style, onPress, ...props }: any) {
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: 'rgba(255,255,255,0.08)' }}
      style={({ pressed }) => [
        style,
        {
          transform: [{ scale: pressed ? 0.96 : 1 }],
          opacity: pressed ? 0.9 : 1,
        },
      ]}
      {...props}
    >
      {children}
    </Pressable>
  );
}

function AddToCartButton({ qty, onPress }: { qty: number; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.addButton}>
      <Text style={styles.addButtonText}>{qty > 0 ? `+ ${qty} в корзину` : 'В корзину'}</Text>
    </Pressable>
  );
}

function AnimatedCard({ children, style, onPress, delay = 0 }: any) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(12)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>      
      <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}>        
        {children}
      </Pressable>
    </Animated.View>
  );
}

function SwipeBackScreen({ children }: { navigation: any; children: React.ReactNode }) {
  return <View style={styles.fullFlex}>{children}</View>;
}

function AppIcon({ name, size = 20, color = COLORS.text }: { name: string; size?: number; color?: string }) {
  const commonProps = { stroke: color, strokeWidth: 1.8, fill: 'none' };

  switch (name) {
    case 'grid':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Rect x="3" y="3" width="7" height="7" rx="1.5" {...commonProps} fill="none" />
          <Rect x="14" y="3" width="7" height="7" rx="1.5" {...commonProps} fill="none" />
          <Rect x="3" y="14" width="7" height="7" rx="1.5" {...commonProps} fill="none" />
          <Rect x="14" y="14" width="7" height="7" rx="1.5" {...commonProps} fill="none" />
        </Svg>
      );
    case 'bag':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M6 8h12l-1 13H7L6 8Z" {...commonProps} />
          <Path d="M9 8a3 3 0 1 1 6 0" {...commonProps} />
        </Svg>
      );
    case 'person':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Circle cx="12" cy="8" r="3.5" {...commonProps} fill="none" />
          <Path d="M5 19a7 7 0 1 1 14 0" {...commonProps} />
        </Svg>
      );
    case 'phone':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Rect x="7" y="2" width="10" height="20" rx="2.5" {...commonProps} fill="none" />
          <Line x1="10" y1="5" x2="14" y2="5" stroke={color} strokeWidth="1.8" />
        </Svg>
      );
    case 'cube':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" {...commonProps} />
          <Path d="M4 7.5 12 12l8-4.5" {...commonProps} />
          <Path d="M12 12v9" {...commonProps} />
        </Svg>
      );
    case 'flash':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="m13 2-8 10h5l-1 10 8-10h-5l1-10Z" {...commonProps} />
        </Svg>
      );
    case 'battery':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Rect x="4" y="7" width="12" height="10" rx="2" {...commonProps} fill="none" />
          <Path d="M16 10h2v4h-2" {...commonProps} />
        </Svg>
      );
    case 'wallet':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M4 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" {...commonProps} />
          <Path d="M18 12h2" {...commonProps} />
        </Svg>
      );
    case 'spark':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="m12 2 1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9L12 2Z" {...commonProps} />
        </Svg>
      );
    case 'settings':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Circle cx="12" cy="12" r="3" {...commonProps} fill="none" />
          <Path d="M19 12a7.2 7.2 0 0 0-.1-1.1l2-1.6-2-3.5-2.4 1a7.4 7.4 0 0 0-1.9-1.1L14 2h-4l-.6 2.7a7.4 7.4 0 0 0-1.9 1.1l-2.4-1-2 3.5 2 1.6A7.2 7.2 0 0 0 5 12a7.2 7.2 0 0 0 .1 1.1l-2 1.6 2 3.5 2.4-1a7.4 7.4 0 0 0 1.9 1.1L10 22h4l.6-2.7a7.4 7.4 0 0 0 1.9-1.1l2.4 1 2-3.5-2-1.6c.1-.4.1-.7.1-1.1Z" {...commonProps} />
        </Svg>
      );
    case 'chat':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M6 4h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-4 3v-3H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" {...commonProps} />
        </Svg>
      );
    case 'send':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M4 12 20 4l-4 16-4-5-8-3Z" {...commonProps} />
        </Svg>
      );
    case 'bell':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M8 18h8" {...commonProps} />
          <Path d="M6 15V10a6 6 0 1 1 12 0v5" {...commonProps} />
          <Path d="M10 19a2 2 0 0 0 4 0" {...commonProps} />
        </Svg>
      );
    case 'arrow-left':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M15 6 9 12l6 6" {...commonProps} />
        </Svg>
      );
    case 'plus':
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Path d="M12 5v14M5 12h14" {...commonProps} />
        </Svg>
      );
    default:
      return (
        <Svg viewBox="0 0 24 24" width={size} height={size}>
          <Circle cx="12" cy="12" r="9" {...commonProps} fill="none" />
        </Svg>
      );
  }
}

function getProductIcon(category: string) {
  switch (category) {
    case 'Pod-системы': return 'phone';
    case 'Расходники': return 'cube';
    case 'Снюс': return 'flash';
    case 'Одноразовые сигареты': return 'battery';
    default: return 'phone';
  }
}

function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <LinearGradient colors={[COLORS.primary, COLORS.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.logoBadge, small && styles.logoBadgeSmall]}>
      <Text style={[styles.logoBadgeText, small && styles.logoBadgeTextSmall]}>M</Text>
    </LinearGradient>
  );
}

function CategoryCard({ title, subtitle, accent, icon, onPress }: { title: string; subtitle: string; accent: string; icon: string; onPress: () => void }) {
  return (
    <ScaleButton style={[styles.categoryCard, { borderColor: `${accent}55` }]} onPress={onPress}>
      <LinearGradient colors={[`${accent}14`, COLORS.surface]} style={styles.categoryImage}>
        <View style={[styles.categoryIconGlow, { backgroundColor: `${accent}22` }]}>
          <AppIcon name={icon} size={24} color={accent} />
        </View>
      </LinearGradient>
      <Text style={styles.categoryTitle}>{title}</Text>
      <Text style={styles.categorySubtitle}>{subtitle}</Text>
    </ScaleButton>
  );
}

function MenuTile({ title, icon, onPress }: { title: string; icon: string; onPress: () => void }) {
  return (
    <ScaleButton style={styles.menuTile} onPress={onPress}>
      <AppIcon name={icon} size={18} color={COLORS.accent} />
      <Text style={styles.menuTileText}>{title}</Text>
    </ScaleButton>
  );
}

function StatusPill({ status }: { status: OrderItem['status'] }) {
  const text = status === 'processing' ? 'В обработке' : status === 'sent' ? 'Отправлен' : 'Доставлен';
  const color = status === 'processing' ? COLORS.accent : status === 'sent' ? '#60A5FA' : COLORS.success;
  return (
    <View style={[styles.statusPill, { backgroundColor: `${color}20` }]}> 
      <Text style={[styles.statusText, { color }]}>{text}</Text>
    </View>
  );
}

function AuthScreen({ navigation, onRegister }: any) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    setLoading(true);
    await onRegister(fullName, email, password, confirmPassword, () => navigation.replace('Main'));
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <FadeScreen style={styles.fullFlex}>
        <ScrollView contentContainerStyle={styles.centeredBody}>
          <View style={styles.logoWrap}>
            <BrandMark />
            <Text style={styles.logoText}>Morsik Opt</Text>
            <Text style={styles.logoSub}>Оптовые продажи</Text>
          </View>
          <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
            <Text style={styles.title}>Создать аккаунт</Text>
            <TextInput value={fullName} onChangeText={setFullName} style={styles.input} placeholder="ФИО" placeholderTextColor={COLORS.secondary} />
            <TextInput value={email} onChangeText={setEmail} style={styles.input} placeholder="Email" placeholderTextColor={COLORS.secondary} keyboardType="email-address" autoCapitalize="none" />
            <TextInput value={password} onChangeText={setPassword} style={styles.input} placeholder="Пароль" secureTextEntry placeholderTextColor={COLORS.secondary} />
            <TextInput value={confirmPassword} onChangeText={setConfirmPassword} style={styles.input} placeholder="Подтверждение пароля" secureTextEntry placeholderTextColor={COLORS.secondary} />
            <Pressable style={[styles.primaryButton, loading && styles.disabledButton]} onPress={handleRegister} disabled={loading}>
              <Text style={styles.primaryButtonText}>{loading ? 'Регистрация...' : 'Создать аккаунт'}</Text>
            </Pressable>
            <Pressable onPress={() => navigation.navigate('Login')}>
              <Text style={styles.inlineLink}>Уже есть аккаунт? Войти</Text>
            </Pressable>
          </LinearGradient>
          <LinearGradient colors={[COLORS.primary, COLORS.accent]} style={styles.bannerCard}>
            <Text style={styles.bannerTitle}>Оптовые цены от 10 000 ₽</Text>
            <Text style={styles.bannerText}>Быстрый заказ, удобная логистика и персональный менеджер.</Text>
          </LinearGradient>
        </ScrollView>
      </FadeScreen>
    </SafeAreaView>
  );
}

function LoginScreen({ navigation, onLogin }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    await onLogin(email, password, () => navigation.replace('Main'));
    setLoading(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <FadeScreen style={styles.fullFlex}>
        <ScrollView contentContainerStyle={styles.centeredBody}>
          <View style={styles.logoWrap}>
            <BrandMark />
            <Text style={styles.logoText}>Morsik Opt</Text>
          </View>
          <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
            <Text style={styles.title}>Вход</Text>
            <TextInput value={email} onChangeText={setEmail} style={styles.input} placeholder="Email" placeholderTextColor={COLORS.secondary} keyboardType="email-address" autoCapitalize="none" />
            <TextInput value={password} onChangeText={setPassword} style={styles.input} placeholder="Пароль" secureTextEntry placeholderTextColor={COLORS.secondary} />
            <Pressable style={[styles.primaryButton, loading && styles.disabledButton]} onPress={handleLogin} disabled={loading}>
              <Text style={styles.primaryButtonText}>{loading ? 'Вход...' : 'Войти'}</Text>
            </Pressable>
            <View style={styles.rowLinks}>
              <Pressable onPress={() => navigation.navigate('Auth')}>
                <Text style={styles.inlineLink}>Регистрация</Text>
              </Pressable>
              <Pressable>
                <Text style={styles.inlineLink}>Забыли пароль?</Text>
              </Pressable>
            </View>
          </LinearGradient>
        </ScrollView>
      </FadeScreen>
    </SafeAreaView>
  );
}

function HomeScreen({ navigation, cartItems, categories, profileIsAdmin }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
          <View style={styles.headerRow}>
            <BrandMark small />
            <View style={styles.headerIcons}>
              {profileIsAdmin ? (
                <Pressable style={styles.iconButton} onPress={() => navigation.navigate('AdminProductAdd')}>
                  <AppIcon name="plus" size={18} color={COLORS.text} />
                </Pressable>
              ) : (
                <View style={styles.badgeIcon}><AppIcon name="bell" size={16} color={COLORS.text} /></View>
              )}
            </View>
          </View>
          <Text style={styles.sectionTitle}>Каталог</Text>
          <Text style={styles.sectionSub}>Выберите раздел для оптового заказа</Text>
          <View style={styles.gridTwo}>
            {categories.map((item: { title: string; subtitle: string; accent: string; icon: string; products: Product[] }) => (
              <CategoryCard key={item.title} title={item.title} subtitle={item.subtitle} accent={item.accent} icon={item.icon} onPress={() => navigation.navigate('ProductList', { title: item.title, products: item.products, categoryKey: item.title })} />
            ))}
          </View>
        </ScrollView>
    </SafeAreaView>
  );
}

function ProductListScreen({ route, navigation, addToCart, cartItems }: any) {
  const { title, products } = route.params;
  const heroRectsRef = useRef<Record<string, { x: number; y: number; width: number; height: number }>>({});

  const openProductDetail = (item: Product) => {
    const rect = heroRectsRef.current[item.id] || { x: 0, y: 0, width: 320, height: 220 };
    navigation.navigate('ProductDetail', {
      product: item,
      heroRect: rect,
      heroImageUri: item.image || 'https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60',
    });
  };

  const productCards = products.map((item: Product, index: number) => {
    const existingQty = cartItems.find((cartItem: CartItem) => cartItem.id === item.id)?.qty || 0;
    return (
      <AnimatedCard key={item.id} delay={index * 60} style={styles.productCard} onPress={() => openProductDetail(item)}>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.productCardInner}>
          <View
            onLayout={(event) => {
              heroRectsRef.current[item.id] = event.nativeEvent.layout;
            }}
          >
            <Image source={{ uri: item.image || 'https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60' }} style={styles.productVisual} />
          </View>
          {existingQty > 0 ? (
            <View style={styles.productQtyBadge}>
              <Text style={styles.productQtyBadgeText}>{existingQty} шт</Text>
            </View>
          ) : null}
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{item.name}</Text>
            <Text style={styles.productBrand}>{item.brand}</Text>
            <Text style={styles.priceLarge}>{item.price} ₽ / шт</Text>
            {item.packPrice ? <Text style={styles.priceSmall}>{item.packPrice} ₽ / партия</Text> : null}
            <Text style={styles.noteText}>{item.note}</Text>
            <View style={styles.metaRow}>
              <View style={styles.badgePill}><Text style={styles.badgePillText}>{item.badge}</Text></View>
              {item.volume ? <View style={styles.badgePill}><Text style={styles.badgePillText}>{item.volume}</Text></View> : null}
            </View>
          </View>
          <View style={styles.productActions}>
            <ScaleButton style={styles.addButton} onPress={() => addToCart(item)}>
              <Text style={styles.addButtonText}>{existingQty > 0 ? `+ ${existingQty + 1} в корзину` : 'В корзину'}</Text>
            </ScaleButton>
          </View>
        </LinearGradient>
      </AnimatedCard>
    );
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <View style={styles.headerRow}>
          <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}>
            <AppIcon name="arrow-left" size={18} color={COLORS.text} />
          </Pressable>
          <Text style={styles.screenTitle}>{title}</Text>
          <Pressable style={styles.iconButton} onPress={() => navigation.navigate('Cart')}>
            <AppIcon name="bag" size={18} color={COLORS.text} />
          </Pressable>
        </View>
        <View style={styles.searchBox}>
          <Text style={styles.searchText}>Поиск по названию</Text>
        </View>
        {products.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateTitle}>Пока нет товаров</Text>
            <Text style={styles.emptyStateText}>Администратор может добавить товары в эту категорию.</Text>
          </View>
        ) : (
          productCards
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function CartScreen({ navigation, cartItems, updateQty, removeFromCart, totalSum }: any) {
  const totalItems = cartItems.reduce((sum: number, item: CartItem) => sum + item.qty, 0);
  const isOrderReady = totalSum >= 10000;
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
          <Text style={styles.screenTitle}>Корзина</Text>
          <Text style={styles.sectionSub}>Быстрое редактирование количества</Text>
          {cartItems.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>Корзина пуста</Text>
              <Text style={styles.emptyStateText}>Добавьте товары из каталога, чтобы оформить оптовый заказ.</Text>
            </View>
          ) : cartItems.map((item: CartItem) => (
            <LinearGradient key={item.id} colors={[COLORS.panel, COLORS.surface]} style={styles.cartItem}>
              <View style={styles.cartThumb}><AppIcon name={getProductIcon(item.category)} size={20} color={COLORS.primary} /></View>
              <View style={styles.cartInfo}>
                <Text style={styles.cartItemName}>{item.name}</Text>
                <Text style={styles.cartItemMeta}>{item.category}</Text>
                <Text style={styles.cartItemPrice}>{item.price} ₽ / шт</Text>
              </View>
              <View style={styles.cartActions}>
                <View style={styles.counterRow}>
                  <Pressable style={styles.countButton} onPress={() => updateQty(item.id, -1)}><Text style={styles.countText}>−</Text></Pressable>
                  <Text style={styles.countValue}>{item.qty}</Text>
                  <Pressable style={styles.countButton} onPress={() => updateQty(item.id, 1)}><Text style={styles.countText}>+</Text></Pressable>
                </View>
                <Text style={styles.cartTotal}>{item.qty * item.price} ₽</Text>
                <Pressable onPress={() => removeFromCart(item.id)}><Text style={styles.removeText}>Удалить</Text></Pressable>
              </View>
            </LinearGradient>
          ))}
          <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Количество позиций</Text>
            <Text style={styles.summaryValue}>{totalItems}</Text>
            <Text style={styles.summaryLabel}>Общая сумма</Text>
            <Text style={styles.summaryAmount}>{totalSum} ₽</Text>
            {isOrderReady ? <Text style={styles.successText}>Минимальный заказ выполнен ✓</Text> : <Text style={styles.warningText}>До минимального заказа: {10000 - totalSum} ₽</Text>}
            <Pressable style={[styles.primaryButton, !isOrderReady && styles.disabledButton]} onPress={() => navigation.navigate('Checkout')}>
              <Text style={styles.primaryButtonText}>Оформить заказ</Text>
            </Pressable>
          </LinearGradient>
        </ScrollView>
    </SafeAreaView>
  );
}

function CheckoutScreen({ navigation, cartItems, totalSum, confirmOrder, orderPlaced }: any) {
  const [deliveryMethod, setDeliveryMethod] = useState<'sdek' | 'pochta'>('sdek');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <Text style={styles.screenTitle}>Оформление заказа</Text>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Сводка по товарам</Text>
          {cartItems.map((item: CartItem) => (
            <Text key={item.id} style={styles.checkoutRow}>{item.name} × {item.qty}</Text>
          ))}
          <Text style={styles.summaryAmount}>{totalSum} ₽</Text>
        </LinearGradient>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
          <Text style={styles.title}>Доставка</Text>
          <View style={styles.radioRow}>
            <Pressable style={[styles.radioOption, deliveryMethod === 'sdek' && styles.radioOptionActive]} onPress={() => setDeliveryMethod('sdek')}>
              <Text style={[styles.radioText, deliveryMethod === 'sdek' && styles.radioTextActive]}>СДЭК</Text>
            </Pressable>
            <Pressable style={[styles.radioOption, deliveryMethod === 'pochta' && styles.radioOptionActive]} onPress={() => setDeliveryMethod('pochta')}>
              <Text style={[styles.radioText, deliveryMethod === 'pochta' && styles.radioTextActive]}>Почта России</Text>
            </Pressable>
          </View>
          <Text style={styles.sectionSub}>{deliveryMethod === 'sdek' ? 'Выбрано: СДЭК' : 'Выбрано: Почта России'}</Text>
          <TextInput style={styles.input} placeholder="Адрес доставки" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} placeholder="Комментарий к заказу" placeholderTextColor={COLORS.secondary} multiline />
          <Pressable style={[styles.primaryButton, totalSum < 10000 && styles.disabledButton]} onPress={confirmOrder}>
            <Text style={styles.primaryButtonText}>Подтвердить заказ</Text>
          </Pressable>
        </LinearGradient>
        {orderPlaced ? (
          <View style={styles.successCard}>
            <Text style={styles.successTitle}>Заказ подтверждён</Text>
            <Text style={styles.successText}>Трек-номер: TRACK-2026-001</Text>
            <Pressable style={styles.secondaryButton} onPress={() => navigation.navigate('Orders')}>
              <Text style={styles.secondaryButtonText}>Открыть историю</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function ProductDetailScreen({ route, navigation }: any) {
  const { product } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.detailShell}>
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <AppIcon name="arrow-left" size={18} color={COLORS.text} />
        </Pressable>
        <View style={styles.detailHeroWrap}>
          <Image source={{ uri: product.image || 'https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60' }} style={styles.detailHeroImage} />
        </View>
        <ScrollView contentContainerStyle={styles.detailContent}>
          <Text style={styles.detailTitle}>{product.name}</Text>
          <Text style={styles.detailBrand}>{product.brand}</Text>
          <Text style={styles.detailPrice}>{product.price} ₽ / шт</Text>
          <Text style={styles.detailNote}>{product.note}</Text>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Категория</Text>
            <Text style={styles.summaryValue}>{product.category}</Text>
            <Text style={styles.summaryLabel}>Партия</Text>
            <Text style={styles.summaryAmount}>{product.packPrice ? `${product.packPrice} ₽` : 'По запросу'}</Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

function ProfileScreen({ navigation, profileName, profileEmail, profileLevel, profileBalance, profileIsAdmin, notificationsEnabled, setNotificationsEnabled, onSignOut }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}><Text style={styles.avatarText}>{profileName.slice(0, 2).toUpperCase()}</Text></View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profileName}</Text>
              <Text style={styles.sectionSub}>{profileEmail}</Text>
              <View style={styles.levelRow}>
                <View style={styles.levelBadge}><Text style={styles.levelBadgeText}>{profileLevel}</Text></View>
                {profileIsAdmin ? <View style={[styles.levelBadge, styles.adminBadge]}><Text style={styles.levelBadgeText}>ADMIN</Text></View> : null}
              </View>
              <Text style={styles.balanceValue}>Баланс: {profileBalance} ₽</Text>
            </View>
          </View>
          <View style={styles.menuGrid}>
            <MenuTile title="Пополнить баланс" icon="wallet" onPress={() => navigation.navigate('TopUp')} />
            <MenuTile title="История заказов" icon="bag" onPress={() => navigation.navigate('Orders')} />
            <MenuTile title="Уровни и бонусы" icon="spark" onPress={() => navigation.navigate('Levels')} />
            <MenuTile title="Настройки" icon="settings" onPress={() => navigation.navigate('Settings')} />
            <MenuTile title="Менеджер" icon="chat" onPress={() => navigation.navigate('Profile')} />
            <MenuTile title="Личный менеджер" icon="send" onPress={() => navigation.navigate('Profile')} />
          </View>
          <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.title}>Уведомления</Text>
              <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ false: COLORS.secondary, true: COLORS.primary }} />
            </View>
            <Pressable style={styles.dangerButton} onPress={onSignOut}>
              <Text style={styles.primaryButtonText}>Выйти из аккаунта</Text>
            </Pressable>
          </LinearGradient>
        </ScrollView>
    </SafeAreaView>
  );
}

function MainScreen({ navigation, cartItems, categories, profileName, profileEmail, profileLevel, profileBalance, profileIsAdmin, notificationsEnabled, setNotificationsEnabled, onSignOut, updateQty, removeFromCart, totalSum }: any) {
  const [activeTab, setActiveTab] = useState<MainTab>('catalog');
  const insets = useSafeAreaInsets();

  const handleTabPress = (tab: MainTab) => {
    setActiveTab(tab);
  };

  const dockItems = useMemo(
    () => [
      {
        icon: (props: { size?: number; color?: string }) => <AppIcon name="grid" size={props.size} color={props.color} />,
        label: 'Каталог',
        onPress: () => handleTabPress('catalog'),
      },
      {
        icon: (props: { size?: number; color?: string }) => <AppIcon name="bag" size={props.size} color={props.color} />,
        label: 'Корзина',
        onPress: () => handleTabPress('cart'),
      },
      {
        icon: (props: { size?: number; color?: string }) => <AppIcon name="person" size={props.size} color={props.color} />,
        label: 'Профиль',
        onPress: () => handleTabPress('profile'),
      },
    ],
    [],
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.fullFlex}>
        {activeTab === 'catalog' ? <View style={styles.fullFlex}><HomeScreen navigation={navigation} cartItems={cartItems} categories={categories} profileIsAdmin={profileIsAdmin} /></View> : null}
        {activeTab === 'cart' ? <View style={styles.fullFlex}><CartScreen navigation={navigation} cartItems={cartItems} updateQty={updateQty} removeFromCart={removeFromCart} totalSum={totalSum} /></View> : null}
        {activeTab === 'profile' ? <View style={styles.fullFlex}><ProfileScreen navigation={navigation} profileName={profileName} profileEmail={profileEmail} profileLevel={profileLevel} profileBalance={profileBalance} profileIsAdmin={profileIsAdmin} notificationsEnabled={notificationsEnabled} setNotificationsEnabled={setNotificationsEnabled} onSignOut={onSignOut} /></View> : null}
      </View>
      <Dock items={dockItems} style={[styles.dockWrapper, { paddingBottom: Math.max(14, insets.bottom + 8) }]} />
    </SafeAreaView>
  );
}

function TopUpScreen({ navigation, onSubmitTopUpRequest, profileBalance }: any) {
  const [amount, setAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async () => {
    const value = Number(amount);
    if (!value || value <= 0) {
      Alert.alert('Ошибка', 'Введите сумму пополнения');
      return;
    }

    const success = await onSubmitTopUpRequest(value);
    if (success) {
      setSubmitted(true);
      setAmount('');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <View style={styles.headerRow}>
          <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}><AppIcon name="arrow-left" size={18} color={COLORS.text} /></Pressable>
          <Text style={styles.screenTitle}>Пополнение баланса</Text>
          <View style={styles.iconButton} />
        </View>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
          <Text style={styles.title}>Сумма</Text>
          <TextInput style={styles.input} value={amount} onChangeText={setAmount} placeholder="Введите сумму" keyboardType="numeric" placeholderTextColor={COLORS.secondary} />
          <Text style={styles.balanceValue}>Текущий баланс: {profileBalance} ₽</Text>
          <View style={styles.quickAmounts}>
            {[5000, 10000, 25000, 50000].map((value) => (
              <Pressable key={value} style={styles.quickChip} onPress={() => setAmount(String(value))}>
                <Text style={styles.quickChipText}>{value}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.title}>Способы оплаты</Text>
          <View style={styles.paymentCard}>
            <Text style={styles.paymentTitle}>СБП</Text>
            <Text style={styles.paymentText}>+7 908 238 0660</Text>
            <Pressable style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Скопировать</Text></Pressable>
          </View>
          <View style={styles.paymentCard}>
            <Text style={styles.paymentTitle}>USDT</Text>
            <Text style={styles.paymentText}>0x91...a3d4</Text>
            <Pressable style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Скопировать</Text></Pressable>
          </View>
          <Text style={styles.noteText}>Переведите указанную сумму, после подтверждения администратором баланс будет пополнен.</Text>
          {submitted ? <Text style={styles.successText}>Заявка отправлена администратору. Ожидайте подтверждения.</Text> : null}
          <Pressable style={styles.primaryButton} onPress={handleSubmit}><Text style={styles.primaryButtonText}>Я оплатил</Text></Pressable>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

function LevelsScreen({ navigation }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <View style={styles.headerRow}>
          <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}><AppIcon name="arrow-left" size={18} color={COLORS.text} /></Pressable>
          <Text style={styles.screenTitle}>Уровни клиента</Text>
          <View style={styles.iconButton} />
        </View>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.levelCard}>
          <Text style={styles.levelTitle}>Текущий уровень</Text>
          <Text style={styles.levelValue}>VIP</Text>
          <Text style={styles.levelText}>Доступна максимальная скидка</Text>
          <View style={styles.progressBar}><View style={styles.progressFill} /></View>
        </LinearGradient>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
          <Text style={styles.title}>Таблица уровней</Text>
          {['Новичок', 'Бронза', 'Серебро', 'Золото', 'VIP'].map((level, index) => (
            <View key={level} style={styles.levelRow}>
              <Text style={styles.levelRowText}>{level}</Text>
              <Text style={styles.levelRowText}>{index === 4 ? 'Макс' : `${index * 5}%`}</Text>
            </View>
          ))}
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

function OrdersScreen({ navigation, orders }: any) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <Text style={styles.screenTitle}>История заказов</Text>
        {orders.map((order: OrderItem) => (
          <LinearGradient key={order.id} colors={[COLORS.panel, COLORS.surface]} style={styles.orderCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.orderNumber}>{order.number}</Text>
              <StatusPill status={order.status} />
            </View>
            <Text style={styles.orderDate}>{order.date}</Text>
            <Text style={styles.orderTotal}>{order.total} ₽</Text>
            {order.track ? <Text style={styles.orderTrack}>{order.track}</Text> : null}
            <Pressable style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Повторить заказ</Text></Pressable>
          </LinearGradient>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function AdminProductAddScreen({ navigation, profileIsAdmin, addProduct }: any) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Pod-системы');
  const [price, setPrice] = useState('');
  const [packPrice, setPackPrice] = useState('');
  const [badge, setBadge] = useState('В наличии');
  const [accent, setAccent] = useState('Новинка');
  const [note, setNote] = useState('');
  const [volume, setVolume] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60');

  const handleSave = async () => {
    if (!profileIsAdmin) {
      Alert.alert('Ошибка', 'Только администратор может добавлять товары.');
      return;
    }
    if (!name.trim() || !brand.trim() || !price.trim()) {
      Alert.alert('Ошибка', 'Заполните название, бренд и цену.');
      return;
    }

    const normalizedCategory = getValidCategory(category);
    setCategory(normalizedCategory);

    await addProduct({
      id: `prod-${Date.now()}`,
      name: name.trim(),
      brand: brand.trim(),
      category: normalizedCategory,
      price: Number(price),
      packPrice: packPrice ? Number(packPrice) : undefined,
      badge: badge.trim() || 'В наличии',
      accent: accent.trim() || 'Новинка',
      note: note.trim() || 'Описание товара',
      volume: volume.trim() || undefined,
      image: image.trim() || 'https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60',
    });
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <View style={styles.headerRow}>
          <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}><AppIcon name="arrow-left" size={18} color={COLORS.text} /></Pressable>
          <Text style={styles.screenTitle}>Добавить товар</Text>
          <View style={styles.iconButton} />
        </View>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
          <Text style={styles.title}>Данные товара</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Название" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} value={brand} onChangeText={setBrand} placeholder="Бренд" placeholderTextColor={COLORS.secondary} />
          <Text style={styles.inputLabel}>Категория</Text>
          <View style={styles.categoryPickerWrap}>
            {productCategories.map((option) => (
              <Pressable key={option} style={[styles.categoryOption, category === option && styles.categoryOptionActive]} onPress={() => setCategory(option)}>
                <Text style={[styles.categoryOptionText, category === option && styles.categoryOptionTextActive]}>{option}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput style={styles.input} value={price} onChangeText={setPrice} placeholder="Цена" keyboardType="numeric" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} value={packPrice} onChangeText={setPackPrice} placeholder="Цена за партию" keyboardType="numeric" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} value={badge} onChangeText={setBadge} placeholder="Статус" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} value={accent} onChangeText={setAccent} placeholder="Отметка" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} value={note} onChangeText={setNote} placeholder="Описание" placeholderTextColor={COLORS.secondary} multiline />
          <TextInput style={styles.input} value={volume} onChangeText={setVolume} placeholder="Объем / упаковка" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} value={image} onChangeText={setImage} placeholder="URL изображения" placeholderTextColor={COLORS.secondary} />
          <Pressable style={styles.primaryButton} onPress={handleSave}>
            <Text style={styles.primaryButtonText}>Сохранить товар</Text>
          </Pressable>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsScreen({ navigation, profileName, profileEmail, profileLevel, profileBalance, profileIsAdmin, notificationsEnabled, setNotificationsEnabled, setProfileName, setProfileEmail, saveProfileName, saveAdminSettings, topupRequests, onApproveTopUpRequest, onRejectTopUpRequest }: any) {
  const [localName, setLocalName] = useState(profileName);

  useEffect(() => {
    setLocalName(profileName);
  }, [profileName]);

  const handleSave = async () => {
    await saveProfileName(localName);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <View style={styles.headerRow}>
          <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}><AppIcon name="arrow-left" size={18} color={COLORS.text} /></Pressable>
          <Text style={styles.screenTitle}>Настройки</Text>
          <View style={styles.iconButton} />
        </View>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
          <Text style={styles.title}>Профиль</Text>
          <TextInput style={styles.input} value={localName} onChangeText={setLocalName} placeholder="ФИО" placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} value={profileEmail} editable={false} placeholder="Email" placeholderTextColor={COLORS.secondary} />
          <Pressable style={styles.primaryButton} onPress={handleSave}>
            <Text style={styles.primaryButtonText}>Сохранить ФИО</Text>
          </Pressable>
          <TextInput style={styles.input} placeholder="Текущий пароль" secureTextEntry placeholderTextColor={COLORS.secondary} />
          <TextInput style={styles.input} placeholder="Новый пароль" secureTextEntry placeholderTextColor={COLORS.secondary} />
          <View style={styles.rowBetween}>
            <Text style={styles.title}>Уведомления</Text>
            <Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ false: COLORS.secondary, true: COLORS.primary }} />
          </View>
          {profileIsAdmin ? (
            <Pressable style={styles.primaryButton} onPress={() => navigation.navigate('Admin')}>
              <Text style={styles.primaryButtonText}>Открыть админ-панель</Text>
            </Pressable>
          ) : null}
          <Text style={styles.versionText}>Версия приложения 1.0.0</Text>
          <Pressable style={styles.dangerButton} onPress={() => navigation.replace('Auth')}>
            <Text style={styles.primaryButtonText}>Выйти из аккаунта</Text>
          </Pressable>
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

function AdminScreen({ navigation, profileIsAdmin, addProduct, saveAdminSettings, topupRequests, onApproveTopUpRequest, onRejectTopUpRequest, profileName, profileEmail, profileBalance, profileLevel }: any) {
  const [activeTab, setActiveTab] = useState<'users' | 'products'>('users');
  const [localLevel, setLocalLevel] = useState(profileLevel);
  const [localBalance, setLocalBalance] = useState(String(profileBalance));
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('Pod-системы');
  const [price, setPrice] = useState('');
  const [packPrice, setPackPrice] = useState('');
  const [badge, setBadge] = useState('В наличии');
  const [accent, setAccent] = useState('Новинка');
  const [note, setNote] = useState('');
  const [volume, setVolume] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60');

  useEffect(() => {
    setLocalLevel(profileLevel);
    setLocalBalance(String(profileBalance));
  }, [profileLevel, profileBalance]);

  const handleSaveAdmin = async () => {
    const balance = Number(localBalance) || 0;
    await saveAdminSettings(localLevel, balance);
  };

  const handleSaveProduct = async () => {
    if (!profileIsAdmin) {
      Alert.alert('Ошибка', 'Только администратор может добавлять товары.');
      return;
    }
    if (!name.trim() || !brand.trim() || !price.trim()) {
      Alert.alert('Ошибка', 'Заполните название, бренд и цену.');
      return;
    }

    const normalizedCategory = getValidCategory(category);
    setCategory(normalizedCategory);

    await addProduct({
      id: `prod-${Date.now()}`,
      name: name.trim(),
      brand: brand.trim(),
      category: normalizedCategory,
      price: Number(price),
      packPrice: packPrice ? Number(packPrice) : undefined,
      badge: badge.trim() || 'В наличии',
      accent: accent.trim() || 'Новинка',
      note: note.trim() || 'Описание товара',
      volume: volume.trim() || undefined,
      image: image.trim() || 'https://images.unsplash.com/photo-1553469387-1d47c1c7ab06?auto=format&fit=crop&w=500&q=60',
    });
    Alert.alert('Готово', 'Товар добавлен');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.pageBody}>
        <View style={styles.headerRow}>
          <Pressable style={styles.iconButton} onPress={() => navigation.goBack()}><AppIcon name="arrow-left" size={18} color={COLORS.text} /></Pressable>
          <Text style={styles.screenTitle}>Админ-панель</Text>
          <View style={styles.iconButton} />
        </View>
        <LinearGradient colors={[COLORS.panel, COLORS.surface]} style={styles.panelCard}>
          <View style={styles.rowBetween}>
            <Pressable style={[styles.secondaryButton, activeTab === 'users' && styles.primaryButton]} onPress={() => setActiveTab('users')}>
              <Text style={styles.secondaryButtonText}>Пополнение пользователей</Text>
            </Pressable>
            <Pressable style={[styles.secondaryButton, activeTab === 'products' && styles.primaryButton]} onPress={() => setActiveTab('products')}>
              <Text style={styles.secondaryButtonText}>Товары</Text>
            </Pressable>
          </View>

          {activeTab === 'users' ? (
            <View style={{ marginTop: 16 }}>
              <Text style={styles.title}>Управление балансом</Text>
              <TextInput style={styles.input} value={localLevel} onChangeText={setLocalLevel} placeholder="Уровень" placeholderTextColor={COLORS.secondary} />
              <TextInput style={styles.input} value={localBalance} onChangeText={setLocalBalance} placeholder="Баланс" placeholderTextColor={COLORS.secondary} keyboardType="numeric" />
              <Pressable style={styles.primaryButton} onPress={handleSaveAdmin}>
                <Text style={styles.primaryButtonText}>Сохранить</Text>
              </Pressable>
              <Text style={[styles.title, { marginTop: 16 }]}>Заявки на пополнение</Text>
              {topupRequests.length === 0 ? <Text style={styles.noteText}>Нет новых заявок</Text> : topupRequests.map((request: TopUpRequest) => (
                <View key={request.id} style={styles.paymentCard}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.paymentTitle}>{request.user_name || request.user_email || 'Пользователь'}</Text>
                    <Text style={styles.balanceValue}>{request.amount} ₽</Text>
                  </View>
                  <Text style={styles.noteText}>{new Date(request.created_at).toLocaleString('ru-RU')}</Text>
                  <View style={styles.rowBetween}>
                    <Pressable style={styles.secondaryButton} onPress={() => onApproveTopUpRequest(request.id)}>
                      <Text style={styles.secondaryButtonText}>Одобрить</Text>
                    </Pressable>
                    <Pressable style={styles.secondaryButton} onPress={() => onRejectTopUpRequest(request.id)}>
                      <Text style={styles.secondaryButtonText}>Отклонить</Text>
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ marginTop: 16 }}>
              <Text style={styles.title}>Добавить товар</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Название" placeholderTextColor={COLORS.secondary} />
              <TextInput style={styles.input} value={brand} onChangeText={setBrand} placeholder="Бренд" placeholderTextColor={COLORS.secondary} />
              <Text style={styles.inputLabel}>Категория</Text>
              <View style={styles.categoryPickerWrap}>
                {productCategories.map((option) => (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    style={[styles.categoryOption, category === option && styles.categoryOptionActive]}
                    onPress={() => setCategory(option)}
                  >
                    <Text style={[styles.categoryOptionText, category === option && styles.categoryOptionTextActive]}>{option}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput style={styles.input} value={price} onChangeText={setPrice} placeholder="Цена" keyboardType="numeric" placeholderTextColor={COLORS.secondary} />
              <TextInput style={styles.input} value={packPrice} onChangeText={setPackPrice} placeholder="Цена за партию" keyboardType="numeric" placeholderTextColor={COLORS.secondary} />
              <TextInput style={styles.input} value={badge} onChangeText={setBadge} placeholder="Статус" placeholderTextColor={COLORS.secondary} />
              <TextInput style={styles.input} value={accent} onChangeText={setAccent} placeholder="Отметка" placeholderTextColor={COLORS.secondary} />
              <TextInput style={styles.input} value={note} onChangeText={setNote} placeholder="Описание" placeholderTextColor={COLORS.secondary} multiline />
              <TextInput style={styles.input} value={volume} onChangeText={setVolume} placeholder="Объем / упаковка" placeholderTextColor={COLORS.secondary} />
              <TextInput style={styles.input} value={image} onChangeText={setImage} placeholder="URL изображения" placeholderTextColor={COLORS.secondary} />
              <Pressable style={styles.primaryButton} onPress={handleSaveProduct}>
                <Text style={styles.primaryButtonText}>Сохранить товар</Text>
              </Pressable>
            </View>
          )}
        </LinearGradient>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function AppShell() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [profileName, setProfileName] = useState('Алексей Михайлов');
  const [profileEmail, setProfileEmail] = useState('alex@morsik.opt');
  const [profileLevel, setProfileLevel] = useState('Начальный');
  const [profileBalance, setProfileBalance] = useState(0);
  const [profileIsAdmin, setProfileIsAdmin] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orders, setOrders] = useState<OrderItem[]>([
    { id: '1', number: '#1042', date: '08.07.2026 10:15', total: 18240, status: 'sent', track: 'CDEK 123456789' },
    { id: '2', number: '#1038', date: '04.07.2026 17:40', total: 12980, status: 'delivered' },
  ]);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const categories = useMemo(() => {
    const grouped = products.reduce((acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {} as Record<string, Product[]>);

    const ordered = defaultCategoryOrder
      .filter((key) => grouped[key])
      .map((title) => ({
        title,
        subtitle: categoryMeta[title]?.subtitle || 'Категория товаров',
        accent: categoryMeta[title]?.accent || COLORS.primary,
        icon: categoryMeta[title]?.icon || getProductIcon(title),
        products: grouped[title],
      }));

    const extra = Object.keys(grouped)
      .filter((title) => !defaultCategoryOrder.includes(title))
      .map((title) => ({
        title,
        subtitle: 'Другие товары',
        accent: COLORS.accent,
        icon: getProductIcon(title),
        products: grouped[title],
      }));

    return [...ordered, ...extra];
  }, [products]);
  const [authUser, setAuthUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [topupRequests, setTopupRequests] = useState<TopUpRequest[]>([]);
  const [screenStack, setScreenStack] = useState<ScreenState[]>([{ name: 'Auth' }]);

  const totalSum = useMemo(() => cartItems.reduce((sum, item) => sum + item.qty * item.price, 0), [cartItems]);

  const navigate = (target: ScreenName, params?: any) => {
    setScreenStack((prev) => {
      const last = prev[prev.length - 1];
      if (last?.name === target) return prev;
      return [...prev, { name: target, params }];
    });
  };

  const goBack = () => {
    setScreenStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const replace = (target: ScreenName, params?: any) => {
    setScreenStack((prev) => (prev.length > 0 ? [...prev.slice(0, -1), { name: target, params }] : [{ name: target, params }]));
  };

  const navigation = { navigate, goBack, replace };
  const currentScreen = screenStack[screenStack.length - 1] || { name: 'Auth' as ScreenName };

  const signUp = async (fullName: string, email: string, password: string, confirmPassword: string, onSuccess: () => void) => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert('Регистрация', 'Все поля должны быть заполнены.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Регистрация', 'Пароль должен содержать не менее 6 символов.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Регистрация', 'Пароли не совпадают.');
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });

      if (error) {
        const message = error.message?.includes('Email') || error.message?.includes('email')
          ? 'Проверьте формат email и попробуйте ещё раз.'
          : error.message?.includes('password') || error.message?.includes('Password')
            ? 'Пароль не соответствует требованиям безопасности.'
            : 'Не удалось создать аккаунт через Supabase. Проверьте соединение и настройки проекта.';

        Alert.alert('Ошибка регистрации', message);
        return;
      }

      if (data.user) {
        setAuthUser(data.user);
        setProfileName(fullName);
        setProfileEmail(email);
        setProfileLevel('Начальный');
        setProfileBalance(1000);
        setProfileIsAdmin(false);
        await saveStoredLocalAuth({
          id: data.user.id,
          email,
          password,
          fullName,
          level: 'Начальный',
          balance: 1000,
          isAdmin: false,
        });
        try {
          await supabase.from('profiles').insert({
            id: data.user.id,
            email,
            full_name: fullName,
            is_admin: false,
            level: 'Начальный',
            balance: 1000,
            created_at: new Date().toISOString(),
          });
        } catch (insertError) {
          // ignore if the table is not configured yet
        }
        onSuccess();
        return;
      }

      Alert.alert('Регистрация', 'Проверьте почту для подтверждения аккаунта.');
    } catch (err: any) {
      console.warn('Registration failed:', err);
      Alert.alert('Ошибка регистрации', 'Не удалось подключиться к Supabase. Проверьте интернет и настройки проекта.');
    }
  };

  const signIn = async (email: string, password: string, onSuccess: () => void) => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Вход', 'Email и пароль обязательны.');
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        const message = error.message?.includes('Invalid login credentials') || error.message?.includes('invalid')
          ? 'Неверный email или пароль.'
          : error.message?.includes('Email') || error.message?.includes('email')
            ? 'Проверьте формат email.'
            : 'Не удалось войти через Supabase. Проверьте интернет и правильность данных.';

        Alert.alert('Ошибка входа', message);
        return;
      }

      if (data.user) {
        setAuthUser(data.user);
        const userProfile = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
        const profileData = userProfile.data || {};
        if (!userProfile.data) {
          const { error: insertError } = await supabase.from('profiles').insert({
            id: data.user.id,
            email,
            full_name: data.user.user_metadata?.full_name || 'Пользователь',
            is_admin: false,
            level: 'Начальный',
            balance: 1000,
            created_at: new Date().toISOString(),
          });
          if (insertError) {
            console.warn('Profile insert failed on sign-in:', insertError.message);
          }
        }
        setProfileName(data.user.user_metadata?.full_name || profileData.full_name || 'Пользователь');
        setProfileEmail(data.user.email || email);
        setProfileLevel(profileData.level || 'Начальный');
        setProfileBalance(profileData.balance || 0);
        setProfileIsAdmin(profileData.is_admin || false);
        setAuthReady(true);
        onSuccess();
        return;
      }

      Alert.alert('Вход', 'Не удалось войти. Проверьте данные.');
    } catch (err: any) {
      console.warn('Sign-in failed:', err);
      Alert.alert('Ошибка входа', 'Не удалось подключиться к Supabase. Проверьте интернет и попробуйте ещё раз.');
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.warn('Sign-out failed:', error);
    }

    setAuthUser(null);
    setAuthReady(true);
    setProfileName('Алексей Михайлов');
    setProfileEmail('alex@morsik.opt');
    setProfileLevel('Начальный');
    setProfileBalance(0);
    setProfileIsAdmin(false);
    setScreenStack([{ name: 'Auth' }]);
  };

  const saveProfileName = async (fullName: string) => {
    if (!authUser) return;
    const { error: authError } = await supabase.auth.updateUser({ data: { full_name: fullName } });
    if (authError) {
      Alert.alert('Ошибка', authError.message);
      return false;
    }

    const { error: profileError } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', authUser.id);
    if (profileError) {
      Alert.alert('Ошибка', profileError.message);
      return false;
    }

    setProfileName(fullName);
    return true;
  };

  const saveAdminSettings = async (level: string, balance: number) => {
    if (!authUser) return false;
    const { error } = await supabase.from('profiles').update({ level, balance }).eq('id', authUser.id);
    if (error) {
      Alert.alert('Ошибка', error.message);
      return false;
    }

    setProfileLevel(level);
    setProfileBalance(balance);
    return true;
  };

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: true });
      if (error) {
        console.warn('Products load failed:', error.message);
        setProducts(initialProducts);
        return;
      }

      if (Array.isArray(data) && data.length > 0) {
        const mappedProducts = data.map((item: any) => ({
          id: item.id,
          name: item.name || '',
          brand: item.brand || '',
          price: Number(item.price || 0),
          packPrice: item.pack_price ?? item.packPrice ?? undefined,
          badge: item.badge || 'В наличии',
          category: item.category || 'Одноразовые сигареты',
          accent: item.accent || 'Новинка',
          note: item.note || '',
          volume: item.volume || undefined,
          image: item.image || undefined,
        })) as Product[];

        setProducts(mappedProducts);
      } else {
        setProducts(initialProducts);
      }
    } catch (err) {
      console.warn('Products load failed:', err);
      setProducts(initialProducts);
    }
  };

  const addProduct = async (product: Product) => {
    const safeProduct = {
      ...product,
      category: getValidCategory(product.category),
    };

    try {
      const { error } = await supabase.from('products').insert({
        id: safeProduct.id,
        name: safeProduct.name,
        brand: safeProduct.brand,
        price: safeProduct.price,
        pack_price: safeProduct.packPrice ?? null,
        badge: safeProduct.badge,
        category: safeProduct.category,
        accent: safeProduct.accent,
        note: safeProduct.note,
        volume: safeProduct.volume ?? null,
        image: safeProduct.image ?? null,
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.warn('Product insert failed:', error.message);
        setProducts((prev) => [...prev, safeProduct]);
        return false;
      }

      await loadProducts();
      return true;
    } catch (err) {
      console.warn('Product insert failed:', err);
      setProducts((prev) => [...prev, safeProduct]);
      return false;
    }
  };

  const loadCart = async () => {
    if (!authUser?.id) {
      setCartItems([]);
      setCartHydrated(false);
      return;
    }

    try {
      const { data, error } = await supabase.from('carts').select('*').eq('user_id', authUser.id).maybeSingle();
      if (error) {
        console.warn('Cart load failed:', error.message);
        setCartItems([]);
        setCartHydrated(true);
        return;
      }

      const savedItems = Array.isArray(data?.items) ? data.items : [];
      setCartItems(savedItems.map((item: any) => ({ ...item, qty: Number(item.qty || 1) })) as CartItem[]);
      setCartHydrated(true);
    } catch (err) {
      console.warn('Cart load failed:', err);
      setCartItems([]);
      setCartHydrated(true);
    }
  };

  const saveCart = async (items: CartItem[]) => {
    if (!authUser?.id) return;
    try {
      await supabase.from('carts').upsert({
        user_id: authUser.id,
        items: items.map((item) => ({ ...item, qty: Number(item.qty || 1) })),
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' });
    } catch (err) {
      console.warn('Cart save failed:', err);
    }
  };

  const loadTopupRequests = async () => {
    if (!authUser?.id) {
      setTopupRequests([]);
      return;
    }

    try {
      if (profileIsAdmin) {
        const { data, error } = await supabase.from('topup_requests').select('*').eq('status', 'pending').order('created_at', { ascending: false });
        if (!error) {
          setTopupRequests((data || []) as TopUpRequest[]);
          return;
        }
        console.warn('Top-up requests load failed:', error.message);
        return;
      }

      const { data, error } = await supabase.from('topup_requests').select('*').eq('user_id', authUser.id).order('created_at', { ascending: false });
      if (!error) {
        setTopupRequests((data || []) as TopUpRequest[]);
      } else {
        console.warn('Top-up requests load failed:', error.message);
      }
    } catch (err) {
      console.warn('Top-up requests load failed:', err);
    }
  };

  const submitTopUpRequest = async (amount: number) => {
    if (!authUser?.id) {
      Alert.alert('Ошибка', 'Сначала войдите в аккаунт');
      return false;
    }

    try {
      const { error } = await supabase.from('topup_requests').insert({
        user_id: authUser.id,
        user_email: authUser.email,
        user_name: profileName,
        amount,
        status: 'pending',
        created_at: new Date().toISOString(),
      });

      if (error) {
        Alert.alert('Ошибка', error.message);
        return false;
      }

      await loadTopupRequests();
      Alert.alert('Готово', 'Заявка отправлена администратору');
      return true;
    } catch (err) {
      console.warn('Top-up request submit failed:', err);
      return false;
    }
  };

  const approveTopUpRequest = async (requestId: string) => {
    try {
      const request = topupRequests.find((item) => item.id === requestId);
      if (!request) return;

      const { data: profileData, error: profileError } = await supabase.from('profiles').select('*').eq('id', request.user_id).maybeSingle();
      if (profileError) {
        console.warn('Profile load failed:', profileError.message);
        return;
      }

      const nextBalance = (Number(profileData?.balance || 0) + Number(request.amount));
      await supabase.from('profiles').update({ balance: nextBalance }).eq('id', request.user_id);
      await supabase.from('topup_requests').update({ status: 'approved' }).eq('id', requestId);

      if (authUser?.id === request.user_id) {
        setProfileBalance(nextBalance);
      }
      await loadTopupRequests();
    } catch (err) {
      console.warn('Top-up approve failed:', err);
    }
  };

  const rejectTopUpRequest = async (requestId: string) => {
    try {
      await supabase.from('topup_requests').update({ status: 'rejected' }).eq('id', requestId);
      await loadTopupRequests();
    } catch (err) {
      console.warn('Top-up reject failed:', err);
    }
  };

  useEffect(() => {
    loadProducts();

    const restoreSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (!error && data?.session?.user) {
          const user = data.session.user;
          const { data: profileData, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();

          if (profileError) {
            console.warn('Profile restore failed:', profileError.message);
          }

          const resolvedProfile = profileData || {};
          if (!profileData) {
            try {
              await supabase.from('profiles').insert({
                id: user.id,
                email: user.email,
                full_name: user.user_metadata?.full_name || 'Пользователь',
                is_admin: false,
                level: 'Начальный',
                balance: 1000,
                created_at: new Date().toISOString(),
              });
            } catch (insertError) {
              console.warn('Profile insert failed on restore:', insertError);
            }
          }

          setAuthUser(user);
          setProfileName(user.user_metadata?.full_name || resolvedProfile.full_name || 'Пользователь');
          setProfileEmail(user.email || '');
          setProfileLevel(resolvedProfile.level || 'Начальный');
          setProfileBalance(resolvedProfile.balance || 0);
          setProfileIsAdmin(resolvedProfile.is_admin || false);
          setScreenStack([{ name: 'Main' }]);
        }
      } catch (restoreError) {
        console.warn('Session restore failed:', restoreError);
      }

      setAuthReady(true);
    };

    restoreSession();

    const productsChannel = supabase.channel('products-realtime');
    productsChannel
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        loadProducts();
      })
      .subscribe();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const user = session.user;
        const { data: profileData, error: profileError } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle();
        if (profileError) {
          console.warn('Profile auth sync failed:', profileError.message);
        }
        if (!profileData) {
          const { error: insertError } = await supabase.from('profiles').insert({
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || 'Пользователь',
            is_admin: false,
            level: 'Начальный',
            balance: 1000,
            created_at: new Date().toISOString(),
          });
          if (insertError) {
            console.warn('Profile insert failed on auth state change:', insertError.message);
          }
        }
        setAuthUser(user);
        setProfileName(user.user_metadata?.full_name || profileData?.full_name || 'Пользователь');
        setProfileEmail(user.email || '');
        setProfileLevel(profileData?.level || 'Начальный');
        setProfileBalance(profileData?.balance || 0);
        setProfileIsAdmin(profileData?.is_admin || false);
        setScreenStack([{ name: 'Main' }]);
      } else {
        setAuthUser(null);
        setScreenStack([{ name: 'Auth' }]);
      }
      setAuthReady(true);
    });

    return () => {
      authListener.subscription.unsubscribe();
      productsChannel.unsubscribe();
    };
  }, []);

  const addToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) => (item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCartItems((prev) => prev.map((item) => (item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item)).filter((item) => item.qty > 0));
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const confirmOrder = () => {
    if (totalSum < 10000) return;
    setOrders((prev) => [{ id: Date.now().toString(), number: `#${Math.floor(1000 + Math.random() * 9000)}`, date: 'Только что', total: totalSum, status: 'processing', track: 'TRACK-2026-001' }, ...prev]);
    setOrderPlaced(true);
  };

  if (!authReady) {
    return (
      <SafeAreaView style={styles.splashContainer}>
        <StatusBar style="light" />
        <View style={styles.splashContent}>
          <View style={styles.splashLogoWrap}>
            <View style={styles.splashGlow} />
            <View style={styles.splashLogo}>
              <Text style={styles.splashLogoText}>M</Text>
            </View>
          </View>
          <Text style={styles.splashTitle}>Morsik Opt</Text>
          <Text style={styles.splashSubtitle}>Восстанавливаем вход и запускаем приложение</Text>
          <View style={styles.loaderRow}>
            <View style={styles.loaderDot} />
            <View style={[styles.loaderDot, styles.loaderDotDelay1]} />
            <View style={[styles.loaderDot, styles.loaderDotDelay2]} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  switch (currentScreen.name) {
    case 'Login':
      return <LoginScreen navigation={navigation as any} onLogin={signIn} />;
    case 'Main':
      return (
        <MainScreen
          navigation={navigation as any}
          cartItems={cartItems}
          categories={categories}
          profileName={profileName}
          profileEmail={profileEmail}
          profileLevel={profileLevel}
          profileBalance={profileBalance}
          profileIsAdmin={profileIsAdmin}
          notificationsEnabled={notificationsEnabled}
          setNotificationsEnabled={setNotificationsEnabled}
          onSignOut={async () => {
            await signOut();
            navigation.replace('Auth');
          }}
          updateQty={updateQty}
          removeFromCart={removeFromCart}
          totalSum={totalSum}
          addToCart={addToCart}
          orders={orders}
          submitTopUpRequest={submitTopUpRequest}
          saveProfileName={saveProfileName}
          saveAdminSettings={saveAdminSettings}
          topupRequests={topupRequests}
          approveTopUpRequest={approveTopUpRequest}
          rejectTopUpRequest={rejectTopUpRequest}
          setProfileName={setProfileName}
          setProfileEmail={setProfileEmail}
          setProfileLevel={setProfileLevel}
          setProfileBalance={setProfileBalance}
          setProfileIsAdmin={setProfileIsAdmin}
          signOut={signOut}
        />
      );
    case 'Home':
      return <HomeScreen navigation={navigation as any} cartItems={cartItems} categories={categories} profileIsAdmin={profileIsAdmin} />;
    case 'ProductList':
      return <ProductListScreen navigation={navigation as any} route={{ params: currentScreen.params }} addToCart={addToCart} cartItems={cartItems} />;
    case 'ProductDetail':
      return <ProductDetailScreen navigation={navigation as any} route={{ params: currentScreen.params }} />;
    case 'Cart':
      return <CartScreen navigation={navigation as any} cartItems={cartItems} updateQty={updateQty} removeFromCart={removeFromCart} totalSum={totalSum} />;
    case 'Checkout':
      return <CheckoutScreen navigation={navigation as any} cartItems={cartItems} totalSum={totalSum} confirmOrder={confirmOrder} orderPlaced={orderPlaced} />;
    case 'Profile':
      return <ProfileScreen navigation={navigation as any} profileName={profileName} profileEmail={profileEmail} profileLevel={profileLevel} profileBalance={profileBalance} profileIsAdmin={profileIsAdmin} notificationsEnabled={notificationsEnabled} setNotificationsEnabled={setNotificationsEnabled} onSignOut={async () => { await signOut(); navigation.replace('Auth'); }} />;
    case 'TopUp':
      return <TopUpScreen navigation={navigation as any} onSubmitTopUpRequest={submitTopUpRequest} profileBalance={profileBalance} />;
    case 'Levels':
      return <LevelsScreen navigation={navigation as any} />;
    case 'Orders':
      return <OrdersScreen navigation={navigation as any} orders={orders} />;
    case 'AdminProductAdd':
      return <AdminProductAddScreen navigation={navigation as any} profileIsAdmin={profileIsAdmin} addProduct={addProduct} />;
    case 'Admin':
      return <AdminScreen navigation={navigation as any} profileIsAdmin={profileIsAdmin} addProduct={addProduct} saveAdminSettings={saveAdminSettings} topupRequests={topupRequests} onApproveTopUpRequest={approveTopUpRequest} onRejectTopUpRequest={rejectTopUpRequest} profileName={profileName} profileEmail={profileEmail} profileBalance={profileBalance} profileLevel={profileLevel} />;
    case 'Settings':
      return <SettingsScreen navigation={navigation as any} profileName={profileName} profileEmail={profileEmail} profileLevel={profileLevel} profileBalance={profileBalance} profileIsAdmin={profileIsAdmin} notificationsEnabled={notificationsEnabled} setNotificationsEnabled={setNotificationsEnabled} setProfileName={setProfileName} setProfileEmail={setProfileEmail} saveProfileName={saveProfileName} saveAdminSettings={saveAdminSettings} topupRequests={topupRequests} onApproveTopUpRequest={approveTopUpRequest} onRejectTopUpRequest={rejectTopUpRequest} />;
    case 'Auth':
    default:
      return <AuthScreen navigation={navigation as any} onRegister={signUp} />;
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centeredBody: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingTop: 28, paddingBottom: 32 },
  pageBody: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 148 },
  fullFlex: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  logoWrap: { alignItems: 'center', marginBottom: 8 },
  logoBadge: { width: 76, height: 76, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary },
  logoBadgeSmall: { width: 48, height: 48, borderRadius: 16 },
  logoBadgeText: { fontSize: 34, fontWeight: '800', color: COLORS.text },
  logoBadgeTextSmall: { fontSize: 24 },
  logoText: { fontSize: 28, fontWeight: '700', color: COLORS.text },
  logoSub: { color: COLORS.secondary, fontSize: 14 },
  panelCard: { borderRadius: 24, padding: 16, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.panel, shadowColor: COLORS.accent, shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 6 },
  bannerCard: { borderRadius: 24, padding: 16, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, shadowColor: COLORS.primary, shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 12 }, elevation: 8 },
  bannerTitle: { color: COLORS.highlight, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  bannerText: { color: COLORS.text, fontSize: 13, lineHeight: 18 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  sectionTitle: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  sectionSub: { fontSize: 14, color: COLORS.secondary, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, color: COLORS.text, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 10 },
  inputLabel: { color: COLORS.secondary, fontSize: 13, marginBottom: 8, marginTop: 2 },
  categoryPickerWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  categoryOption: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.surface },
  categoryOptionActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  categoryOptionText: { color: COLORS.text, fontSize: 13 },
  categoryOptionTextActive: { color: COLORS.text, fontWeight: '700' },
  primaryButton: { backgroundColor: COLORS.primary, borderRadius: 16, paddingVertical: 12, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: COLORS.border },
  disabledButton: { opacity: 0.45 },
  primaryButtonText: { color: COLORS.text, fontWeight: '700', fontSize: 16 },
  inlineLink: { color: COLORS.highlight, marginTop: 8, textAlign: 'center' },
  rowLinks: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  gridTwo: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  categoryCard: { width: '48%', backgroundColor: COLORS.surface, borderRadius: 22, padding: 14, borderWidth: 1, borderColor: COLORS.border, minHeight: 156, marginBottom: 12, shadowColor: COLORS.accent, shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 5 },
  categoryImage: { height: 96, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 10, overflow: 'hidden' },
  categoryIconGlow: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  categoryTitle: { color: COLORS.text, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  categorySubtitle: { color: COLORS.secondary, fontSize: 12 },
  headerIcons: { flexDirection: 'row', alignItems: 'center' },
  badgeIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  screenTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  iconButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.panel, alignItems: 'center', justifyContent: 'center' },
  splashContainer: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' },
  splashContent: { width: '100%', paddingHorizontal: 24, alignItems: 'center' },
  splashLogoWrap: { width: 160, height: 160, borderRadius: 100, alignItems: 'center', justifyContent: 'center', marginBottom: 18 },
  splashGlow: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: `${COLORS.primary}22` },
  splashLogo: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border },
  splashLogoText: { fontSize: 52, color: COLORS.text, fontWeight: '900' },
  splashTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  splashSubtitle: { fontSize: 14, color: COLORS.secondary, textAlign: 'center', lineHeight: 20, maxWidth: 330 },
  loaderRow: { flexDirection: 'row', marginTop: 18 },
  loaderDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.accent, opacity: 0.72 },
  loaderDotDelay1: { opacity: 0.92 },
  loaderDotDelay2: { opacity: 1 },
  searchBox: { borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.surface, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  searchText: { color: COLORS.secondary },
  productCard: { borderRadius: 22, padding: 0, borderWidth: 1, borderColor: COLORS.border, backgroundColor: 'transparent', marginBottom: 14, overflow: 'hidden' },
  productCardInner: { borderRadius: 0, padding: 14, borderWidth: 0, borderColor: 'transparent', flexDirection: 'row', alignItems: 'flex-start', backgroundColor: COLORS.surface },
  productVisual: { width: 58, height: 58, borderRadius: 14, backgroundColor: COLORS.panel, alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1 },
  productName: { color: COLORS.text, fontWeight: '700' },
  productBrand: { color: COLORS.secondary, fontSize: 12 },
  priceLarge: { color: COLORS.text, fontWeight: '700', fontSize: 16 },
  priceSmall: { color: COLORS.accent, fontSize: 12 },
  noteText: { color: COLORS.secondary, fontSize: 12 },
  metaRow: { flexDirection: 'row', marginTop: 4 },
  badgePill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: `${COLORS.primary}22` },
  badgePillText: { color: COLORS.text, fontSize: 11 },
  productActions: { justifyContent: 'space-between', alignItems: 'flex-end' },
  counterRow: { flexDirection: 'row', alignItems: 'center' },
  countButton: { width: 28, height: 28, borderRadius: 8, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' },
  countText: { color: COLORS.text, fontWeight: '700' },
  countValue: { color: COLORS.text, minWidth: 18, textAlign: 'center' },
  addButton: { backgroundColor: COLORS.primary, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, marginTop: 8, alignItems: 'center', justifyContent: 'center', minWidth: 118, borderWidth: 1, borderColor: COLORS.border, shadowColor: COLORS.primary, shadowOpacity: 0.14, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  addButtonText: { color: COLORS.text, fontWeight: '700', textAlign: 'center' },
  productQtyBadge: { position: 'absolute', top: 10, right: 10, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: `${COLORS.primary}dd`, borderWidth: 1, borderColor: COLORS.border, zIndex: 2 },
  productQtyBadgeText: { color: COLORS.text, fontSize: 11, fontWeight: '700' },
  emptyState: { backgroundColor: COLORS.panel, borderRadius: 16, padding: 20, alignItems: 'center' },
  emptyStateTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  emptyStateText: { color: COLORS.secondary, textAlign: 'center' },
  cartItem: { padding: 14, borderRadius: 0, borderWidth: 0, borderColor: 'transparent', flexDirection: 'row', backgroundColor: COLORS.surface },
  cartThumb: { width: 48, height: 48, borderRadius: 12, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' },
  cartInfo: { flex: 1 },
  cartItemName: { color: COLORS.text, fontWeight: '700' },
  cartItemMeta: { color: COLORS.secondary, fontSize: 12 },
  cartItemPrice: { color: COLORS.accent, fontSize: 12 },
  cartActions: { alignItems: 'flex-end' },
  cartTotal: { color: COLORS.text, fontWeight: '700' },
  adminBadge: { backgroundColor: COLORS.primary, marginLeft: 10 },
  removeText: { color: COLORS.primary, fontSize: 12 },
  summaryCard: { backgroundColor: COLORS.surface, borderRadius: 0, padding: 16, borderWidth: 0, borderColor: 'transparent' },
  summaryLabel: { color: COLORS.secondary, fontSize: 12 },
  summaryValue: { color: COLORS.text, fontSize: 18, fontWeight: '700', marginBottom: 8 },
  summaryAmount: { color: COLORS.text, fontSize: 24, fontWeight: '800', marginTop: 4 },
  successText: { color: COLORS.success, marginTop: 8 },
  warningText: { color: COLORS.warning, marginTop: 8 },
  radioRow: { flexDirection: 'row', marginBottom: 10 },
  radioOption: { borderRadius: 999, backgroundColor: COLORS.surface, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: 'transparent' },
  radioOptionActive: { backgroundColor: COLORS.primary + '18', borderColor: COLORS.primary },
  radioText: { color: COLORS.text },
  radioTextActive: { color: COLORS.primary, fontWeight: '700' },
  checkoutRow: { color: COLORS.secondary, marginVertical: 2 },
  successCard: { backgroundColor: `${COLORS.success}15`, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: COLORS.success, marginTop: 8 },
  successTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
  secondaryButton: { backgroundColor: COLORS.surface, borderRadius: 0, paddingVertical: 10, paddingHorizontal: 12, alignItems: 'center', marginTop: 10, borderWidth: 0 },
  secondaryButtonText: { color: COLORS.text, fontWeight: '700' },
  profileHeader: { backgroundColor: COLORS.panel, borderRadius: 0, padding: 16, borderWidth: 0, borderColor: 'transparent', flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary },
  avatarText: { color: COLORS.text, fontSize: 22, fontWeight: '700' },
  profileInfo: { flex: 1 },
  profileName: { color: COLORS.text, fontSize: 18, fontWeight: '700' },
  levelBadge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: `${COLORS.accent}22` },
  levelBadgeText: { color: COLORS.text, fontSize: 12 },
  balanceValue: { color: COLORS.accent, fontSize: 16, fontWeight: '700' },
  menuGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  menuTile: { width: '48%', backgroundColor: COLORS.surface, borderRadius: 0, padding: 14, borderWidth: 0, borderColor: 'transparent', alignItems: 'center', minHeight: 92, justifyContent: 'center' },
  menuTileText: { color: COLORS.text, fontSize: 13, textAlign: 'center' },
  quickAmounts: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  quickChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 8, backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border },
  quickChipText: { color: COLORS.text },
  paymentCard: { backgroundColor: COLORS.surface, borderRadius: 0, padding: 12, marginBottom: 10, borderWidth: 0, borderColor: 'transparent' },
  paymentTitle: { color: COLORS.text, fontWeight: '700' },
  paymentText: { color: COLORS.secondary, marginTop: 4, marginBottom: 8 },
  levelCard: { backgroundColor: COLORS.surface, borderRadius: 0, padding: 16, borderWidth: 0, borderColor: 'transparent' },
  levelTitle: { color: COLORS.secondary, fontSize: 12 },
  levelValue: { color: COLORS.text, fontSize: 28, fontWeight: '800', marginTop: 4 },
  levelText: { color: COLORS.secondary, marginTop: 4, marginBottom: 8 },
  progressBar: { height: 10, borderRadius: 999, backgroundColor: COLORS.surface },
  progressFill: { height: 10, width: '80%', borderRadius: 999, backgroundColor: COLORS.primary },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  levelRowText: { color: COLORS.text },
  orderCard: { backgroundColor: COLORS.panel, borderRadius: 0, padding: 14, borderWidth: 0, borderColor: 'transparent' },
  orderNumber: { color: COLORS.text, fontWeight: '700' },
  orderDate: { color: COLORS.secondary },
  orderTotal: { color: COLORS.text, fontWeight: '700' },
  orderTrack: { color: COLORS.accent },
  statusPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  statusText: { fontWeight: '700', fontSize: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  versionText: { color: COLORS.secondary, marginVertical: 8 },
  dangerButton: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
  dockWrapper: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  addButtonContainer: { backgroundColor: COLORS.accent, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, marginTop: 8, alignItems: 'center' },
  swipeBackOverlay: { backgroundColor: 'rgba(0,0,0,0.22)' },
  detailShell: { flex: 1, backgroundColor: COLORS.background },
  backButton: { position: 'absolute', top: 54, left: 18, zIndex: 20, width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(5,7,11,0.7)', alignItems: 'center', justifyContent: 'center' },
  detailHeroWrap: { position: 'absolute', top: 0, left: 0, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden', backgroundColor: COLORS.surface },
  detailHeroImage: { width: '100%', height: '100%' },
  detailContent: { paddingTop: 320, paddingHorizontal: 18, paddingBottom: 32 },
  detailTitle: { color: COLORS.text, fontSize: 24, fontWeight: '800' },
  detailBrand: { color: COLORS.secondary, fontSize: 14 },
  detailPrice: { color: COLORS.text, fontSize: 20, fontWeight: '700' },
  detailNote: { color: COLORS.secondary, fontSize: 14, lineHeight: 20 },
});
