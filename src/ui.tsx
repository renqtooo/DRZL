import { type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, KeyboardAvoidingView, Platform, useWindowDimensions } from 'react-native';
import { Icon, IconButton, MD3LightTheme, Surface, Text, TouchableRipple, useTheme } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { type Current, type Garment, type Hour, type Place, type Slot, time, weatherLabel } from './model';

const palettes = {
  sun: { primary: '#714421', container: '#FFE0B4', on: '#442408', bg: '#FBF5EC', sheet: '#FFFDF8', line: '#E8DCCB', sky: ['#A85D39', '#744025', '#47233B'] },
  cloud: { primary: '#344EA4', container: '#DFE7FF', on: '#1C3178', bg: '#F3F5FC', sheet: '#FEFFFF', line: '#E0E5F2', sky: ['#5776C9', '#354F9E', '#2D3174'] },
  rain: { primary: '#146470', container: '#C9F0F6', on: '#00424B', bg: '#EFF6F7', sheet: '#FCFFFF', line: '#D5E6E8', sky: ['#337D8B', '#205969', '#233855'] },
  snow: { primary: '#45578B', container: '#DFE7FF', on: '#253661', bg: '#F3F6FB', sheet: '#FCFEFF', line: '#DDE6F4', sky: ['#5277A5', '#415784', '#384865'] },
  night: { primary: '#5844A2', container: '#EAE1FF', on: '#352477', bg: '#F4F1FB', sheet: '#FEFCFF', line: '#E6DEF4', sky: ['#585091', '#373465', '#28274F'] },
} as const;

export function palette(current?: Current) {
  return palettes[current ? weatherLabel(current.code, current.day).kind : 'cloud'];
}
export function weatherTheme(current?: Current) {
  const p = palette(current);
  return {
    ...MD3LightTheme,
    roundness: 6,
    colors: { ...MD3LightTheme.colors, primary: p.primary, onPrimary: '#FFFFFF', primaryContainer: p.container,
      onPrimaryContainer: p.on, secondaryContainer: p.container, onSecondaryContainer: p.on, background: p.bg, surface: p.sheet,
      surfaceVariant: p.container, onSurface: '#191C29', onSurfaceVariant: '#495065', outline: '#68718A', outlineVariant: p.line,
      elevation: { level0: 'transparent', level1: p.sheet, level2: p.bg, level3: p.container, level4: p.container, level5: p.container },
    },
  };
}

export const icons: Record<Slot, string> = { base: 'tshirt-crew-outline', mid: 'tshirt-crew', shell: 'hanger', legs: 'human-male', feet: 'shoe-sneaker', extra: 'umbrella-outline' };
export const layout = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  stack: { gap: 14 },
  title: { fontWeight: '700', letterSpacing: -0.5 },
  label: { fontWeight: '700' },
});

export function Panel({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <Surface elevation={0} style={{ borderWidth: 1, borderColor: colors.outlineVariant, borderRadius: 28, padding: 18, gap: 13 }}>{children}</Surface>;
}

export function Sheet({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const { colors } = useTheme();
  const { height, width } = useWindowDimensions();
  return <Modal animationType="fade" transparent visible onRequestClose={close} statusBarTranslucent>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, alignItems: 'center', justifyContent: width >= 600 ? 'center' : 'flex-end' }}>
      <Pressable onPress={close} accessibilityLabel="Chiudi pannello" style={[StyleSheet.absoluteFill, { backgroundColor: '#171A346B' }]} />
      <View accessibilityViewIsModal style={{ backgroundColor: colors.surface, borderRadius: 28, width: '100%', maxWidth: 540, maxHeight: height * 0.88, padding: 20, paddingBottom: 26 }}>
        <View style={layout.between}><Text variant="headlineSmall" style={layout.title}>{title}</Text>
          <IconButton icon="close" accessibilityLabel="Chiudi" onPress={close} /></View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14, paddingBottom: 6 }}>{children}</ScrollView>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

export function ItemTile({ item, onPress }: { item: Garment; onPress?: () => void }) {
  const { colors } = useTheme();
  const content = <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6, minHeight: 44 }}>
    <View style={{ width: 36, height: 36, backgroundColor: colors.primaryContainer, alignItems: 'center', justifyContent: 'center', borderRadius: 12 }}>
      <Icon source={icons[item.slot]} size={20} color={colors.onPrimaryContainer} />
    </View>
    <Text variant="bodyLarge" style={{ flexShrink: 1 }}>{item.name}</Text>
  </View>;
  return onPress ? <TouchableRipple onPress={onPress} accessibilityRole="button">{content}</TouchableRipple> : content;
}

export function WeatherHero({ place, current, onPlace, loading, updated }: {
  place: Place; current?: Current; onPlace: () => void; loading: boolean; updated?: string;
}) {
  const p = palette(current);
  const condition = current ? weatherLabel(current.code, current.day) : undefined;
  return <LinearGradient colors={p.sky} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
    style={{ borderRadius: 32, minHeight: 260, padding: 22, overflow: 'hidden', justifyContent: 'space-between', gap: 14 }}>
    <View style={{ position: 'absolute', right: -54, top: -105, height: 286, width: 286, borderRadius: 180, backgroundColor: '#FFFFFF12' }} />
    <View style={{ position: 'absolute', right: -76, bottom: -132, height: 260, width: 260, borderRadius: 160, borderWidth: 1, borderColor: '#FFFFFF35' }} />
    <View style={layout.between}>
      <TouchableRipple onPress={onPlace} borderless accessibilityRole="button" accessibilityLabel={`Cambia città, ${place.name}`} style={{ borderRadius: 24, backgroundColor: '#FFFFFF24' }}>
        <View style={[layout.row, { paddingHorizontal: 13, minHeight: 44 }]}><Icon source="map-marker-outline" size={18} color="white" />
          <Text variant="labelLarge" style={{ color: 'white', fontWeight: '700' }}>{place.name}</Text><Icon source="chevron-down" size={19} color="white" /></View>
      </TouchableRipple>
      <Text variant="labelMedium" style={{ color: '#FFFFFFE6' }}>{updated ?? 'Adesso'}</Text>
    </View>
    <View style={layout.between}>
      <View style={{ flexShrink: 1 }}>
        <Text style={{ color: 'white', fontSize: 74, lineHeight: 86, fontWeight: '400', letterSpacing: -5 }}>{current ? `${Math.round(current.temp)}°` : '—'}</Text>
        <Text variant="titleMedium" style={{ color: 'white' }}>{condition?.label ?? (loading ? 'Aggiornamento meteo…' : 'Meteo non disponibile')}</Text>
      </View>
      <Icon source={condition?.icon ?? 'weather-partly-cloudy'} size={102} color="#FFFFFFED" />
    </View>
    <Text variant="labelLarge" style={{ color: 'white' }}>{current ? `Percepita ${Math.round(current.feels)}°` : 'Previsioni da Open-Meteo'}</Text>
  </LinearGradient>;
}

export function Timeline({ hours, timezone }: { hours: Hour[]; timezone: string }) {
  const { colors } = useTheme();
  if (!hours.length) return null;
  return <Panel>
    <View style={layout.between}><Text variant="titleMedium" style={layout.label}>Previsioni orarie</Text><Text variant="labelSmall">Open-Meteo</Text></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {hours.map(h => <View key={h.at} style={{ minWidth: 69, paddingVertical: 10, alignItems: 'center', gap: 6, borderRadius: 17, backgroundColor: colors.background }}>
        <Text variant="labelMedium">{time(h.at, timezone)}</Text>
        <Icon size={25} color={colors.primary} source={weatherLabel(h.code).icon} />
        <Text variant="titleMedium" style={layout.label}>{Math.round(h.temp)}°</Text>
        <Text variant="labelSmall" accessibilityLabel={h.chance === null ? 'Probabilità pioggia non disponibile' : `Pioggia ${h.chance}%`}>☂ {h.chance ?? '–'}{h.chance === null ? '' : '%'}</Text>
        <Text variant="labelSmall">{Math.round(h.wind)} km/h</Text>
      </View>)}
    </ScrollView>
  </Panel>;
}
