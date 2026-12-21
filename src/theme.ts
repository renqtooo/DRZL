import { MD3DarkTheme, MD3LightTheme, useTheme } from 'react-native-paper';
import { type Current, weatherLabel } from './model';

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, section: 32, touch: 48 };
export const radius = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, full: 999 };
export const motion = { enter: 180, expand: 280, distance: 8 };
export type Appearance = 'system' | 'light' | 'dark';
export const appearances = { system: 'Sistema', light: 'Chiaro', dark: 'Scuro' };
const daylight = {
  sun: ['#C6E6FF', '#FFF6D6', '#76A6BB', '#5F9E91', '#34817E', '#245CB6', '#E0EDFF'],
  cloud: ['#CCDEFA', '#EFF7FF', '#91ADCA', '#739AB3', '#47728A', '#345DA9', '#DFEBFF'],
  snow: ['#C3DEEF', '#F6FDFF', '#A4BCD3', '#84AABF', '#51809A', '#365F9D', '#E1F1FF'],
  rain: ['#AAC5DB', '#E0F4F4', '#789BB4', '#5D8F98', '#306579', '#156579', '#D6F1F4'],
  night: ['#BBBEEB', '#EEDFFF', '#8A96C0', '#707CAD', '#454F82', '#514F9B', '#EAE7FF'],
};
const twilight = {
  sun: ['#21416A', '#665754', '#445A70', '#38605F', '#193D49', '#A4CAFF', '#214979'],
  cloud: ['#263F60', '#415B78', '#3F5674', '#304E61', '#203C50', '#AFCBFF', '#274670'],
  snow: ['#314F6B', '#536A83', '#5C7B93', '#3D5B6E', '#173A4B', '#ABD9FB', '#224A64'],
  rain: ['#1D394B', '#345B65', '#35546B', '#264B57', '#112D3D', '#94D6E4', '#184957'],
  night: ['#192343', '#464573', '#454877', '#343862', '#222843', '#C2C5FF', '#363C70'],
};
export function weatherTheme(current: Current | undefined, dark: boolean, loaded: boolean, reduced: boolean) {
  const base = dark ? MD3DarkTheme : MD3LightTheme;
  const kind = current ? weatherLabel(current.code, current.day).kind : 'cloud';
  const swatch = (dark ? twilight : daylight)[kind];
  const primary = swatch[5]!;
  const surface = dark ? '#121D29' : '#FFFFFF';
  const background = dark ? '#121D29' : '#DCE7F2';
  const surfaceContainer = dark ? '#1D2D3C' : '#F5F9FD';
  const onSurface = dark ? '#E5F0FB' : '#1E354C';
  const fonts = { ...base.fonts };
  for (const key of Object.keys(fonts) as (keyof typeof fonts)[]) {
    const title = /headline|title|label/.test(key);
    const bold = /headline|titleLarge/.test(key);
    Object.assign(fonts, { [key]: { ...base.fonts[key],
      ...(loaded ? { fontFamily: bold ? 'DMBold' : title ? 'DMSemi' : 'DMRegular', fontWeight: 'normal' } : {}),
      ...(title && { letterSpacing: bold ? -0.5 : 0 }),
    } });
  }
  return {
    ...base, roundness: radius.xs, fonts, brandFont: loaded ? 'Righteous' : undefined, animation: { ...base.animation, scale: reduced ? 0 : 1 },
    colors: {
      ...base.colors, primary, onPrimary: dark ? '#0A2540' : '#FFFFFF', primaryContainer: swatch[6]!,
      onPrimaryContainer: dark ? '#E1F0FF' : '#1B4271',
      secondary: dark ? '#ABD6C0' : '#396853', onSecondary: dark ? '#092B22' : '#FFFFFF',
      secondaryContainer: dark ? '#29483F' : '#E0F2E9', onSecondaryContainer: dark ? '#C3F7DE' : '#235943',
      tertiary: dark ? '#9CE1D2' : '#1A6A60', tertiaryContainer: dark ? '#203F40' : '#E8F8F3',
      onTertiaryContainer: dark ? '#BCF1E2' : '#255C51', onTertiary: dark ? '#092F28' : '#FFFFFF',
      background, onBackground: onSurface, surface, surfaceContainer, onSurface,
      surfaceVariant: dark ? '#263949' : '#E7F0F8', onSurfaceVariant: dark ? '#B7C9DD' : '#546B81',
      outline: dark ? '#8EA4BA' : '#72879B', outlineVariant: dark ? '#314458' : '#C7D7E6',
      error: dark ? '#FFB4AF' : '#AD302C', success: dark ? '#99DEBF' : '#24634D', warning: dark ? '#FFCF91' : '#874E12',
      backdrop: dark ? '#030D1BB0' : '#14293E69',
      elevation: { level0: 'transparent', level1: surface, level2: surfaceContainer, level3: dark ? '#24384A' : '#EAF2F9', level4: swatch[6]!, level5: swatch[6]! },
    },
    scene: { sky: swatch[0]!, horizon: swatch[1]!, distant: swatch[2]!, middle: swatch[3]!, foreground: swatch[4]!,
      mist: dark ? '#203448' : '#E6F3FF', ink: dark ? '#FFFFFF' : '#142F4B', cloud: dark ? '#94ABC4' : '#FFFFFF',
      kind, sun: '#FFCD63', light: '#FFF6CC', lake: dark ? '#3A6985' : '#A6DDE8', frost: '#F6FAFF',
      trees: dark ? '#112636' : '#2A5964' },
  };
}
export const useDesign = () => useTheme<ReturnType<typeof weatherTheme>>();
