import { t } from './language';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import {
  Animated,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ActivityIndicator, Chip as PaperChip, Icon, IconButton, Text, TouchableRipple } from 'react-native-paper'
import { garmentName, placeName, type Current, type Garment, type Hour, type Place, type Slot, time, weatherLabel, slotNames } from './model'
import { GarmentArt, Landscape } from './illustrations'
import { motion, radius, space, useDesign } from './theme'

export const icons: Record<Slot, string> = {
  base: 'tshirt-crew-outline',
  mid: 'tshirt-crew',
  shell: 'hanger',
  legs: 'human-male',
  feet: 'shoe-sneaker',
  extra: 'umbrella-outline'
}
export const layout = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  stack: { gap: space.lg },
  title: { letterSpacing: -0.5, flexShrink: 1 },
  label: { letterSpacing: 0 },
  action: { minHeight: space.touch + space.xs },
  column: { minWidth: 0, gap: space.xl },
  grow: { flex: 1, minWidth: 0 },
  section: { gap: space.md },
  nav: { paddingHorizontal: space.xl, paddingVertical: space.sm },
  content: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.xxl, gap: space.xl },
  header: { paddingHorizontal: space.xl, minHeight: 64 },
  brand: { width: 36, height: 36, borderRadius: radius.md },
  brandName: { letterSpacing: 0.8 },
  note: { padding: space.md, borderRadius: radius.lg, flexDirection: 'row', alignItems: 'center', gap: space.md }
})

export function Chip(props: ComponentProps<typeof PaperChip>) {
  const { colors } = useDesign()
  const selected = !!props.selected
  return (
    <PaperChip
      {...props}
      mode='flat'
      showSelectedOverlay={false}
      selectedColor={selected ? colors.onPrimaryContainer : colors.onSurfaceVariant}
      accessibilityState={{ selected }}
      style={{
        backgroundColor: selected ? colors.primaryContainer : colors.surfaceContainer,
        borderRadius: radius.md,
        minHeight: 44,
        justifyContent: 'center'
      }}
      textStyle={{ color: selected ? colors.onPrimaryContainer : colors.onSurface, marginVertical: space.md }}
    />
  )
}

export function Reveal({ children }: { children: ReactNode }) {
  const { animation } = useDesign()
  const progress = useRef(new Animated.Value(animation.scale ? 0 : 1)).current
  useEffect(() => {
    if (!animation.scale) {
      progress.setValue(1)
      return
    }
    const effect = Animated.timing(progress, {
      toValue: 1,
      duration: motion.enter,
      useNativeDriver: Platform.OS !== 'web'
    })
    effect.start()
    return () => effect.stop()
  }, [animation.scale, progress])
  return (
    <Animated.View
      style={{
        gap: space.xl,
        opacity: progress,
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [motion.distance, 0] }) }]
      }}
    >
      {children}
    </Animated.View>
  )
}
export function Panel({ children }: { children: ReactNode }) {
  return <View style={layout.section}>{children}</View>
}
export function HoldToDepart({ onConfirm, onShortPress }: { onConfirm: () => void; onShortPress: () => void }) {
  const { colors } = useDesign()
  const progress = useRef(new Animated.Value(0)).current
  const animation = useRef<Animated.CompositeAnimation | null>(null)
  const holding = useRef(false)
  const confirmed = useRef(false)
  useEffect(
    () => () => {
      holding.current = false
      animation.current?.stop()
    },
    []
  )
  function start() {
    confirmed.current = false
    holding.current = true
    animation.current?.stop()
    progress.setValue(0)
    animation.current = Animated.timing(progress, { toValue: 1, duration: 1200, useNativeDriver: false })
    animation.current.start(({ finished }) => {
      if (finished && holding.current) {
        holding.current = false
        confirmed.current = true
        onConfirm()
      }
    })
  }
  function cancel() {
    holding.current = false
    animation.current?.stop()
    progress.setValue(0)
  }
  return (
    <Pressable
      onPressIn={start}
      onPressOut={cancel}
      onPress={() => {
        if (!confirmed.current) onShortPress()
        confirmed.current = false
      }}
      accessibilityRole='button'
      accessibilityLabel={t("Esco così")}
      accessibilityHint={t("Tieni premuto per iniziare l’uscita")}
      style={{
        minHeight: space.touch + space.xs,
        borderRadius: radius.full,
        backgroundColor: colors.primary,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Animated.View
        pointerEvents='none'
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 0,
          width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
          backgroundColor: colors.onPrimary,
          opacity: 0.22
        }}
      />
      <View pointerEvents='none' style={layout.row}>
        <Icon source='door-open' size={20} color={colors.onPrimary} />
        <Text variant='labelLarge' style={{ color: colors.onPrimary }}>
          {t("Uscita")}
        </Text>
      </View>
    </Pressable>
  )
}
export function Sheet({ title, children, close }: { title: string; children: ReactNode; close?: () => void }) {
  const { colors, animation } = useDesign()
  const { height, width } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const [keyboard, setKeyboard] = useState(0)
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (event) =>
      setKeyboard(event.endCoordinates.height)
    )
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () =>
      setKeyboard(0)
    )
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  const wide = width >= 600
  const backdrop = [StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]
  return (
    <Modal
      animationType={animation.scale ? 'fade' : 'none'}
      transparent
      visible
      onRequestClose={close}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, alignItems: 'center', justifyContent: wide ? 'center' : 'flex-end' }}
      >
        {close ? (
          <Pressable onPress={close} accessibilityLabel={t("Chiudi pannello")} style={backdrop} />
        ) : (
          <View style={backdrop} />
        )}
        <View
          accessibilityViewIsModal
          style={{
            backgroundColor: colors.surface,
            borderRadius: wide ? radius.xl : 0,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            width: '100%',
            maxWidth: 540,
            maxHeight: Math.max(200, height - insets.top - space.section - keyboard),
            padding: space.xl,
            paddingTop: space.md,
            paddingBottom: Math.max(insets.bottom, space.xxl)
          }}
        >
          <View style={[layout.between, !close && { minHeight: space.touch }]}>
            <Text accessibilityRole='header' variant='titleLarge' style={layout.title}>
              {title}
            </Text>
            {close && <IconButton icon='close' accessibilityLabel={t("Chiudi")} onPress={close} />}
          </View>
          <ScrollView
            keyboardShouldPersistTaps='handled'
            automaticallyAdjustKeyboardInsets
            contentContainerStyle={{ gap: space.lg, paddingVertical: space.sm }}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
export function ItemTile({ item, onPress }: { item: Garment; onPress?: () => void }) {
  const { colors } = useDesign()
  const content = (
    <View style={layout.row}>
      <View style={{ backgroundColor: colors.surfaceContainer, borderRadius: radius.lg, padding: space.xs }}>
        <GarmentArt item={item} size={48} />
      </View>
      <Text variant='bodyLarge' style={{ flexShrink: 1 }}>
        {garmentName(item)}
      </Text>
    </View>
  )
  return onPress ? (
    <TouchableRipple style={layout.grow} onPress={onPress} accessibilityRole='button'>
      {content}
    </TouchableRipple>
  ) : (
    content
  )
}
export function Look({ items, onPress }: { items: Garment[]; onPress?: () => void }) {
  const { colors } = useDesign()
  const order = Object.keys(slotNames)
  const sorted = items.slice().sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot))
  const { width, fontScale } = useWindowDimensions()
  const columns = width < 360 || fontScale > 1.15 ? 3 : 4
  const count = Math.min(columns, sorted.length)
  const illustrationSize = Math.min(80, Math.floor((width - 2 * space.xl) / count) - 2 * space.sm)
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space.md }}>
      {sorted.map((item) => (
        <View key={item.id} style={{ width: `${100 / count}%`, alignItems: 'center' }}>
          <Pressable
            disabled={!onPress}
            onPress={onPress}
            accessibilityRole={onPress ? 'button' : 'text'}
            accessibilityLabel={garmentName(item)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.65 : 1,
              alignItems: 'center',
              gap: space.sm,
              width: '100%'
            })}
          >
            <View style={{ borderRadius: radius.xl, backgroundColor: colors.surfaceContainer, padding: space.xs }}>
              <GarmentArt item={item} size={illustrationSize} />
            </View>
            <Text variant='labelMedium' style={{ textAlign: 'center' }}>
              {garmentName(item)}
            </Text>
          </Pressable>
        </View>
      ))}
    </View>
  )
}

export function WeatherHero({
  place,
  current,
  onPlace,
  loading,
  updated
}: {
  place: Place
  current?: Current
  onPlace: () => void
  loading: boolean
  updated?: string
}) {
  const { scene, brandFont } = useDesign()
  const condition = current ? weatherLabel(current.code, current.day) : undefined
  const ink = { color: scene.ink }
  return (
    <View
      style={{
        borderRadius: radius.xl,
        minHeight: 180,
        paddingHorizontal: space.xl,
        paddingVertical: space.md,
        overflow: 'hidden',
        backgroundColor: scene.mist
      }}
    >
      <Landscape night={current?.day === false} storm={(current?.code ?? 0) >= 95} />
      <TouchableRipple
        onPress={onPlace}
        borderless
        accessibilityRole='button'
        accessibilityLabel={t("Cambia città, {0}", placeName(place))}
        style={{ alignSelf: 'flex-start', borderRadius: radius.md, maxWidth: '80%' }}
      >
        <View style={[layout.row, { minHeight: 44 }]}>
          <Icon source='map-marker-outline' size={20} color={scene.ink} />
          <Text variant='titleMedium' numberOfLines={1} style={[ink, layout.title]}>
            {placeName(place)}
          </Text>
          <Icon source='chevron-down' size={20} color={scene.ink} />
        </View>
      </TouchableRipple>
      <View style={[layout.row, { minHeight: 68 }]}>
        <Text variant='displayLarge' style={[ink, { letterSpacing: -1.5, fontFamily: brandFont }]}>
          {current ? `${Math.round(current.temp)}°` : '—'}
        </Text>
        {loading && <ActivityIndicator size={16} color={scene.ink} />}
      </View>
      <Text variant='titleMedium' style={ink}>
        {condition?.label ?? (loading ? t("Aggiornamento…") : t("Meteo assente"))}
      </Text>
      <Text variant='bodySmall' style={ink}>
        {current ? t("Percepita {0}°{1}", Math.round(current.feels), updated ? ' · ' + updated : '') : 'Open-Meteo'}
      </Text>
    </View>
  )
}

export function Timeline({ hours, timezone }: { hours: Hour[]; timezone: string }) {
  const { colors } = useDesign()
  if (!hours.length) return null
  return (
    <Panel>
      <Text variant='titleMedium'>{t("Previsioni orarie")}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.xs }}>
        {hours.map((h, index) => {
          const clock = time(h.at, timezone)
          const label = weatherLabel(h.code, h.day ?? true)
          return (
            <View
              key={h.at}
              accessible
              accessibilityLabel={t("{0}, {1}, {2} gradi, pioggia {3}, vento {4} chilometri orari", clock, label.label, Math.round(h.temp), h.chance ?? t("incerta"), Math.round(h.wind))}
              style={{
                minWidth: 64,
                paddingVertical: space.md,
                alignItems: 'center',
                gap: space.sm,
                borderRadius: radius.lg,
                backgroundColor: index === 0 ? colors.primaryContainer : colors.surfaceContainer
              }}
            >
              <Text variant='labelMedium'>{clock}</Text>
              <Icon size={24} color={colors.primary} source={label.icon} />
              <Text variant='titleMedium'>{Math.round(h.temp)}°</Text>
              <View style={[layout.row, { gap: space.xs }]}>
                <Icon source='water-outline' size={14} color={colors.primary} />
                <Text variant='labelSmall'>{h.chance === null ? '–' : h.chance + '%'}</Text>
              </View>
              <Text variant='labelSmall'>{Math.round(h.wind)} km/h</Text>
            </View>
          )
        })}
      </ScrollView>
    </Panel>
  )
}
