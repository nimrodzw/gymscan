import { Platform } from 'react-native';

export type Track = 'women' | 'general';

/** Colours match the films: yellow is what you touch, red is the muscle working, amber is what helps. */
export const signal = { touch: '#FFC02E', working: '#D93A25', helping: '#B8700F', workingBright: '#FF6A50', helpingBright: '#F2A93B' };

const general = { ink: '#0B2A2F', stage: '#0B2A2F', stageSoft: '#1D4A50', onStage: '#F2F7F6', onStageMuted: '#A9C6C6', surface: '#EFF4F3', card: '#FFFFFF', line: '#D3DFDD', muted: '#4B6669' };
const women = { ink: '#2A1531', stage: '#2A1531', stageSoft: '#4C3150', onStage: '#F9F4FA', onStageMuted: '#CDB8D1', surface: '#F5F1F6', card: '#FFFFFF', line: '#E1D7E4', muted: '#6A5571' };
export type Palette = typeof general;
export const paletteFor = (t: Track | undefined): Palette => (t === 'women' ? women : general);

export const font = {
  display: 'BigShoulders_800ExtraBold',
  body: 'InstrumentSans_400Regular',
  medium: 'InstrumentSans_500Medium',
  bold: 'InstrumentSans_600SemiBold',
};
export const radius = { sm: 10, md: 16, lg: 24, pill: 999 };
export const maxWidth = Platform.OS === 'web' ? 480 : 640;
