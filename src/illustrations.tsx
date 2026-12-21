import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useDesign } from './theme';
import type { Garment } from './model';

export function Landscape({ night, storm }: { night: boolean; storm: boolean }) {
  const { scene: s, dark } = useDesign();
  const id = useId().replace(/[^a-z0-9]/gi, '');
  const snow = s.kind === 'snow';
  const wet = s.kind === 'rain';
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%" viewBox="0 0 360 184" preserveAspectRatio="xMaxYMid slice" accessible={false}>
    <Defs>
      <LinearGradient id={id + 'sky'} x1="0%" y1="0%" x2="0%" y2="100%">
        <Stop offset={0} stopColor={s.sky} /><Stop offset={0.74} stopColor={s.horizon} />
      </LinearGradient>
      <LinearGradient id={id + 'veil'} x1="0%" y1="0%" x2="100%" y2="0%">
        <Stop offset={0} stopColor={s.mist} stopOpacity=".98" /><Stop offset={0.32} stopColor={s.mist} stopOpacity=".89" />
        <Stop offset={0.68} stopColor={s.mist} stopOpacity="0" />
      </LinearGradient>
    </Defs>
    <Rect width="360" height="184" fill={'url(#' + id + 'sky)'} />
    {night && <G fill={s.frost}>{[174,191,213,225,249,302,325,338].map((x,i) => <Circle key={x} cx={x} cy={12 + i*19%46} r={i%2 ? 1 : 1.6} />)}</G>}
    {!wet && !snow && <G>
      <Circle cx="273" cy="58" r="51" fill={s.light} opacity=".18" />
      <Circle cx="273" cy="58" r="38" fill={s.light} opacity=".3" />
      {night ? <Path d="M288 79A29 29 0 1 1 275 29A26 26 0 0 0 288 79" fill={s.light} />
        : <Circle cx="273" cy="58" r="28" fill={s.sun} />}
    </G>}
    <G fill={s.cloud}>
      <Path opacity=".68" d="M153 56q2-9 13-9 7-14 21-7 9 2 10 10 11-2 15 6z" />
      <Path opacity=".88" d="M301 46q3-10 15-10 4-10 13-12 17-5 24 11 7-2 18 2v9z" />
      {s.kind !== 'sun' && <Path d="M210 78q1-12 14-13 8-17 27-9 10-19 28-14 16 3 19 18 17-1 22 18z" />}
    </G>
    <Path d="M110 139L196 100Q206 94 212 99L231 105L270 81L313 105L350 74L372 86V160H100Z" fill={s.distant} opacity=".6" />
    <Path d="M105 142L203 117L236 112L268 122Q302 104 360 82V147Z" fill={s.middle} />
    {snow && <Path d="M251 93L270 81L293 94L271 90L268 95L263 89ZM313 105L350 74L367 85L348 82L340 91L337 87Z" fill={s.frost} />}
    <Path d="M0 125Q120 97 202 134Q219 140 248 141L360 135V184H0Z" fill={s.lake} />
    <Path d="M111 111Q158 97 201 120L247 141H97Z" fill={s.middle} />
    <Path d="M226 145h66m-22 5h32m-84 6h32m9 6h24m-75 7h65" stroke={s.frost} strokeWidth="1.6" opacity=".66" strokeLinecap="round" />
    <Path d="M0 134Q134 105 205 151L256 184H0ZM221 184Q288 167 303 149Q322 125 360 122V184Z" fill={s.foreground} />
    <G fill={s.trees}>
      {[{ x: 290, y: 157, h: 26 }, { x: 310, y: 153, h: 48 }, { x: 323, y: 142, h: 33 }, { x: 344, y: 150, h: 76 }, { x: 359, y: 147, h: 46 }].map(({x,y,h}) =>
        <G key={x} transform={`translate(${x} ${y}) scale(${h/55})`}><Path d="M-1 0V-12H-11L-6-23H-9L-4-34H-6L0-55L6-34H4L9-23H6L11-12H1V0Z" /></G>)}
      <Path d="M249 184Q317 149 360 148V184Z" />
    </G>
    {!wet && !snow && <Path d="M202 79q5-2 8 3 1-6 7-7m8-6q4 0 6 3 2-4 5-4" stroke={s.ink} fill="none" strokeLinecap="round" strokeWidth="1.6" />}
    {storm && <Path fill={s.sun} d="M258 72L248 94H258L253 107L275 83H264L270 72Z" />}
    {(wet || snow) && Array.from({ length: 28 }, (_,i) => {
      const x = 183 + 19*i%175, y = 52 + 23*i%119;
      return snow ? <Circle key={i} cx={x} cy={y} r={1 + i%2} fill={s.frost} /> :
        <Path key={i} d={`M${x} ${y}l-3 8`} stroke={dark ? s.frost : s.trees} strokeWidth="1.4" strokeLinecap="round" opacity=".55" />;
    })}
    <Rect width="360" height="184" fill={'url(#' + id + 'veil)'} />
    </Svg>
  </View>;
}

// Illustration pigments stay independent of text and control colors.
const fabric = { tee: '#8ABBE8', long: '#A3BADE', tank: '#9AD9C6', shell: '#537FB6', mid: '#82B6A1', denim: '#5679A7',
  sand: '#D5BFA2', sole: '#FDFEFF', outline: '#365575', shade: '#203E64', bright: '#FFFFFF', scarf: '#E4A36D' };
export function GarmentArt({ item, size = 68 }: { item: Garment; size?: number }) {
  const { id, slot } = item;
  const f = fabric;
  const shirt = slot === 'base' || slot === 'mid' || slot === 'shell';
  const short = id === 'shorts';
  const jacket = slot === 'shell';
  const hood = id === 'sweat' || jacket;
  const color = jacket ? f.shell : slot === 'mid' ? f.mid : id === 'long' ? f.long : id === 'tank' ? f.tank : f.tee;
  const tee = id === 'tee' || (slot === 'base' && item.warmth <= 1);
  return <Svg width={size} height={size} viewBox="0 0 80 80" accessible={false}>
    <Ellipse cx="40" cy="73" rx="24" ry="3" fill={f.shade} opacity=".09" />
    <G strokeLinejoin="round" strokeLinecap="round">
      {shirt && <>
        {hood && <Path d="M25 21Q19 3 40 4Q61 3 55 21Z" fill={color} stroke={f.outline} strokeWidth="1.5" />}
        <Path d={id === 'tank' ? 'M22 11L31 10Q40 35 49 10L58 11Q55 32 61 34L60 68H20L19 34Q25 32 22 11Z' :
          tee ? 'M29 11L17 16L5 30L17 40L23 34L21 66Q40 70 59 66L57 34L63 40L75 30L63 16L51 11Q40 21 29 11Z' :
          'M29 13L16 18Q10 25 6 59L16 63L23 37L21 68H59L57 37L64 63L74 59Q70 25 64 18L51 13Q40 20 29 13Z'}
          fill={color} stroke={f.outline} strokeWidth="1.65" />
        <Path d="M24 33L29 59Q44 65 58 54L59 66Q39 69 22 65Z" fill={f.shade} opacity=".14" />
        {id !== 'tank' && <Path d="M29 12Q39 27 51 12Q40 18 29 12Z" fill={f.shade} opacity=".62" />}
        {!tee && <Path d="M23 63H57M11 56L17 58M69 56L63 58" stroke={f.outline} opacity=".75" strokeWidth="1.4" />}
        {hood && <Path d="M35 21V32M45 21V29M28 52L32 44H48L52 52V57H28Z" fill="none" stroke={f.sole} strokeWidth="1.6" />}
        {jacket && <Path d="M40 19V66M29 13L39 26L51 13" fill="none" stroke={f.outline} strokeWidth="2" />}
        {tee && <Path d="M47 29H54V35L50 37L47 35Z" fill="none" stroke={f.outline} opacity=".6" />}
      </>}
      {slot === 'legs' && <G transform={short ? 'translate(0 11) scale(1 .75)' : undefined}>
        <Path d="M21 7H59L64 70H46L40 31L34 70H16Z" fill={id === 'jeans' ? f.denim : f.sand} stroke={f.outline} strokeWidth="1.7" />
        <Path d="M20 14H60M32 14Q32 24 21 24M48 14Q48 24 59 24M40 14V27Q44 27 44 20M17 65H34M46 65H63" stroke={f.outline} fill="none" strokeWidth="1.4" />
        <Path d="M21 9H26L22 68H17ZM41 29L46 31L52 69H46Z" fill={f.shade} opacity=".22" />
        <Circle cx="40" cy="10" r="1.5" fill={f.sole} />
      </G>}
      {slot === 'feet' && <G transform="translate(0 8) rotate(-8 40 40)">
        <Path d="M8 29Q15 35 23 30L30 20L51 39Q55 42 67 44Q75 45 74 57Q41 65 6 55Z" fill={item.rain ? f.mid : f.sole} stroke={f.outline} strokeWidth="1.9" />
        <Path d="M8 31Q19 41 22 53L8 51ZM27 35L44 46L34 51L25 44Z" fill={f.tee} />
        <Path d="M6 50Q39 58 73 51M35 26L28 32M41 31L34 37M46 36L40 41" fill="none" stroke={f.outline} strokeWidth="1.8" />
      </G>}
      {slot === 'extra' && (item.rain ? <>
        <Path d="M40 9V65Q41 74 32 69Q30 68 30 64" stroke={f.outline} strokeWidth="3" fill="none" />
        <Path d="M7 39Q40 -16 73 39Q65 33 56 39Q40 32 24 39Q15 33 7 39Z" fill={f.tee} stroke={f.outline} strokeWidth="2" />
        <Path d="M24 38Q40 -12 56 38Q40 32 24 38" fill={f.shell} />
      </> : <Path d="M17 14Q40 5 63 14L60 30L50 32L58 62L44 66L37 39L32 70L17 67L25 32L18 29Z" fill={f.scarf} stroke={f.outline} strokeWidth="2" />)}
    </G>
  </Svg>;
}
