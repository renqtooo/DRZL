import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { radius, space, useDesign } from './theme';

type Props = {
  value: string; // "YYYY-MM-DD HH:MM" in the place time zone
  mode: 'date' | 'time';
  onChange: (next: string) => void;
  label?: string;
  variant?: 'field' | 'action';
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

const days = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const months = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

function shortDate(stamp: string) {
  const [year, month, day] = stamp.slice(0, 10).split('-').map(Number);
  const at = new Date(Date.UTC(year!, month! - 1, day!));
  return `${days[at.getUTCDay()]} ${day} ${months[month! - 1]}`;
}

// On web the browser provides the native date and time pickers.
export function ClockField({ value, mode, onChange, label, variant = 'field', selected = false, style }: Props) {
  const { colors } = useDesign();
  const display = label ?? (mode === 'time' ? value.slice(11, 16) : shortDate(value));
  const inputValue = mode === 'time' ? value.slice(11, 16) : value.slice(0, 10);
  function emit(picked: string) {
    if (!picked) return;
    onChange(mode === 'time' ? `${value.slice(0, 10)} ${picked}` : `${picked} ${value.slice(11)}`);
  }
  const picker = <input type={mode} aria-label={label ?? (mode === 'time' ? 'Ora' : 'Data')} value={inputValue}
    onChange={event => emit(event.target.value)} autoComplete="off"
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', border: 0, margin: 0, padding: 0 }} />;

  if (variant === 'action') {
    return <View style={[{ position: 'relative', minHeight: space.touch + space.xs, borderRadius: radius.full, borderWidth: 1,
      borderColor: selected ? colors.primary : colors.outline, backgroundColor: selected ? colors.primaryContainer : 'transparent',
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingHorizontal: space.lg }, style]}>
      <Icon source="clock-outline" size={20} color={colors.primary} />
      <Text variant="labelLarge" style={{ color: selected ? colors.onPrimaryContainer : colors.onSurface }}>{display}</Text>
      {picker}
    </View>;
  }
  return <View style={[{ position: 'relative', minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.outlineVariant,
    backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.md }, style]}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      <Icon source={mode === 'time' ? 'clock-outline' : 'calendar-outline'} size={20} color={colors.onSurfaceVariant} />
      <Text variant="bodyLarge">{display}</Text>
    </View>
    <Icon source="chevron-down" size={20} color={colors.onSurfaceVariant} />
    {picker}
  </View>;
}
