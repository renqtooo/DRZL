import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Button, Icon, Text } from 'react-native-paper';
import { layout } from './ui';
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
const pad = (value: number) => String(value).padStart(2, '0');

function shortDate(stamp: string) {
  const [year, month, day] = stamp.slice(0, 10).split('-').map(Number);
  const at = new Date(Date.UTC(year!, month! - 1, day!));
  return `${days[at.getUTCDay()]} ${day} ${months[month! - 1]}`;
}

function toPickerDate(stamp: string) {
  const [date, clock] = stamp.split(' ');
  const [year, month, day] = date!.split('-').map(Number);
  const [hours, minutes] = clock!.split(':').map(Number);
  return new Date(year!, month! - 1, day!, hours!, minutes!, 0, 0);
}

function fromPickerDate(at: Date) {
  return `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())} ${pad(at.getHours())}:${pad(at.getMinutes())}`;
}

function merge(original: string, picked: Date, mode: 'date' | 'time') {
  const next = fromPickerDate(picked);
  return mode === 'time' ? `${original.slice(0, 10)} ${next.slice(11)}` : `${next.slice(0, 10)} ${original.slice(11)}`;
}

export function ClockField({ value, mode, onChange, label, variant = 'field', selected = false, style }: Props) {
  const { colors } = useDesign();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Date>();
  const display = label ?? (mode === 'time' ? value.slice(11, 16) : shortDate(value));
  const icon = mode === 'time' ? 'clock-outline' : 'calendar-outline';

  function start() {
    setDraft(toPickerDate(value));
    setOpen(true);
  }
  function commit(picked?: Date) {
    setOpen(false);
    if (picked) onChange(merge(value, picked, mode));
  }
  function change(event: DateTimePickerEvent, picked?: Date) {
    if (Platform.OS === 'android') {
      commit(event.type === 'set' ? picked : undefined);
    } else if (picked) {
      setDraft(picked);
    }
  }

  const field = variant === 'action'
    ? <Pressable onPress={start} accessibilityRole="button" accessibilityLabel={display} accessibilityState={{ selected }}
        style={({ pressed }) => [{
          minHeight: space.touch + space.xs, borderRadius: radius.full, borderWidth: 1,
          borderColor: selected ? colors.primary : colors.outline,
          backgroundColor: selected ? colors.primaryContainer : 'transparent',
          opacity: pressed ? 0.7 : 1,
        }, style]}>
        <View style={[layout.row, { flex: 1, justifyContent: 'center', paddingHorizontal: space.lg }]}>
          <Icon source="clock-outline" size={20} color={colors.primary} />
          <Text variant="labelLarge" style={{ color: colors.onPrimaryContainer }}>{display}</Text>
        </View>
      </Pressable>
    : <Pressable onPress={start} accessibilityRole="button" accessibilityLabel={`${mode === 'time' ? 'Ora' : 'Data'}: ${display}`}
        style={({ pressed }) => [{
          minHeight: 52, borderRadius: radius.md, borderWidth: 1, borderColor: colors.outlineVariant,
          backgroundColor: colors.surface, opacity: pressed ? 0.7 : 1,
        }, style]}>
        <View style={[layout.between, { flex: 1, paddingHorizontal: space.md }]}>
          <View style={layout.row}>
            <Icon source={icon} size={20} color={colors.onSurfaceVariant} />
            <Text variant="bodyLarge">{display}</Text>
          </View>
          <Icon source="chevron-down" size={20} color={colors.onSurfaceVariant} />
        </View>
      </Pressable>;

  return <>
    {field}
    {open && Platform.OS === 'android' && <DateTimePicker value={draft ?? toPickerDate(value)} mode={mode}
      display={mode === 'time' ? 'clock' : 'calendar'} is24Hour onChange={change} />}
    {open && Platform.OS === 'ios' && <Modal transparent animationType="fade" visible onRequestClose={() => commit()}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.backdrop }]} onPress={() => commit()} accessibilityLabel="Chiudi selettore" />
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space.lg, gap: space.md }}>
          <Text variant="titleMedium">{mode === 'time' ? 'Scegli l’ora' : 'Scegli la data'}</Text>
          <DateTimePicker value={draft ?? toPickerDate(value)} mode={mode} display="spinner" is24Hour locale="it-IT" onChange={change} />
          <View style={layout.row}>
            <Button style={layout.grow} onPress={() => commit()}>Annulla</Button>
            <Button style={layout.grow} mode="contained" onPress={() => commit(draft)}>Fatto</Button>
          </View>
        </View>
      </View>
    </Modal>}
  </>;
}
