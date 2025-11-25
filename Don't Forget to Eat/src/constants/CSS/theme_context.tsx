import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors_light, gradients_light } from './light_mode/design_light';
import { colors_dark, gradients_dark } from './dark_mode/design_dark';
import { StyleSheet, Dimensions } from 'react-native';

const windowHeight = Dimensions.get('window').height;

export type ThemeMode = 'light' | 'dark';



export interface Theme {
  mode: ThemeMode;
  colors: ReturnType<typeof createSlices>['colors'];
  gradients: ReturnType<typeof createSlices>['gradients'];
  spacing: typeof spacing;
  radii: typeof radii;
  typography: ReturnType<typeof createSlices>['typography'];
  appStyles: ReturnType<typeof createSlices>['appStyles'];
}

const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
const radii = { sm: 4, md: 8, lg: 12, xl: 16, pill: 999 };


// Create theme slices (colors, gradients, typography, app styles) for a mode
function createSlices(mode: ThemeMode) {
  const isLight = mode === 'light';
  const paletteColors = isLight ? colors_light : colors_dark;
  const paletteGradients = isLight ? gradients_light : gradients_dark;

  const colors = {
    primary: paletteColors.primary,


    mainContent: paletteColors.mainContent,
    subContent: paletteColors.subContent,
    descriptionText: paletteColors.descriptionText,

    shadow: paletteColors.shadow,
    borderLight: paletteColors.borderLight,
    backgroundLight: paletteColors.backgroundLight,
    navCardBackground: paletteColors.navCardBackground,
    cardBackground: paletteColors.cardBackground,
    sectionBackground: paletteColors.sectionBackground,
    containerBackground: paletteColors.containerBackground,
    progressBarBackground: paletteColors.progressBarBackground,
    progressBarFill: paletteColors.progressBarFill,

    btnActive: paletteColors.btnActive,
    btnPrimary: paletteColors.btnPrimary,
    btnSecondary: paletteColors.btnSecondary,
    btnGhost: paletteColors.btnGhost,
    btnDanger: paletteColors.btnDanger,

  } as const;

  const gradients = {
    header: paletteGradients.header,
    content: paletteGradients.content,
    background: paletteGradients.background,
  } as const;


  const typography = StyleSheet.create({
    pageTitle: { fontSize: 30, fontWeight: 'bold', color: colors.mainContent},
    sectionTitle: { color: colors.mainContent, fontSize: 20, fontWeight: '600' },
    sectionDescription: { color: colors.descriptionText, fontSize: 14 },
    paragraph: { color: colors.mainContent, fontSize: 18, lineHeight: 28 },
    bulletItem: { color: colors.mainContent, fontSize: 18, lineHeight: 28 },
    cardTitle: { color: colors.mainContent, fontSize: 20, fontWeight: '600' },
    navCardTitle: { alignItems: 'center', color: colors.subContent, fontSize: 20, fontWeight: '600',padding:5 },
    cardDescription: { color: colors.descriptionText, fontSize: 14 },
    gradientBackground: { flex:1, borderBottomWidth:5, borderBottomColor: colors.borderLight },
  });

  const appStyles = StyleSheet.create({
    screenContainer: { flex: 1, backgroundColor: colors.backgroundLight },
    scrollView: { flex: 1 },
    contentOuter: { flex: 1, padding: spacing.xs, },
    gradientPanel: { borderRadius: radii.xl, borderWidth: 0, borderColor: colors.borderLight, overflow: 'hidden' },
    panelInner: { padding: spacing.md, gap: spacing.xl },
    cardList: { gap: spacing.lg },

    card: {
      backgroundColor: colors.cardBackground,
      padding: spacing.lg,
      borderRadius: radii.lg,
      borderWidth: 0,
      borderColor: colors.borderLight,
      gap: spacing.xs,
      shadowColor: colors.shadow,
      shadowOpacity: 0.4,
      shadowRadius: 12,
      shadowOffset: { width: 2, height: 4 },
      elevation: 5,
    },
    navCard: {
      backgroundColor: colors.navCardBackground,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      alignItems: 'center',
      margin: spacing.sm,
      marginLeft: spacing.sm,
      borderRadius: radii.lg,
      borderWidth: 0,
      borderColor: colors.borderLight,

      shadowColor: colors.shadow,
      shadowOpacity: 0.4,
      shadowRadius: 12,
      shadowOffset: { width: 2, height: 4 },
      elevation: 5,
    },


    progressBar: {
      backgroundColor: colors.progressBarBackground,
      padding: spacing.lg,
      borderRadius: radii.lg,
      borderWidth: 0,
      borderColor: colors.borderLight,
      gap: spacing.xs,
      shadowColor: colors.shadow,
      shadowOpacity: 0.4,
      shadowRadius: 12,
      shadowOffset: { width: 2, height: 4 },
      elevation: 5,
    },
    section: {
      backgroundColor: colors.sectionBackground,
      padding: spacing.lg,
      borderRadius: radii.lg,
      borderWidth: 0,
      borderColor: colors.borderLight,
      gap: spacing.xs,
      shadowColor: colors.shadow,
      shadowOpacity: 0.4,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 5,
    },
    container: {
      backgroundColor: colors.containerBackground,
      padding: spacing.md,
      borderRadius: radii.lg,
      borderWidth: 0,
      borderColor: colors.borderLight,
      gap: spacing.md,
    },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    label: { fontSize: 18, fontWeight: '600', color: colors.mainContent, flexShrink: 1 },
    wrapper: {
      backgroundColor: 'transparent',
      padding: spacing.lg,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.borderLight,
      gap: spacing.sm,
    },
    title: { fontSize: 18, fontWeight: '600', color: colors.mainContent},
    subtitle: { fontSize: 14, color: colors.descriptionText, },
    track: {
      height: 16,
      backgroundColor: colors.primary,
      borderRadius: radii.pill,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    progressFill: { height: '100%', backgroundColor: colors.progressBarFill},
    editBtn: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: radii.md,
      backgroundColor: colors.mainContent,
    },
    editBtnActive: { backgroundColor: colors.btnActive },
    editBtnText: { color: colors.mainContent, fontWeight: '500' },
    fieldsRow: { flexDirection: 'row', gap: spacing.lg },
    fieldBlock: { flex: 1, gap: spacing.xs },
    smallLabel: { fontSize: 12, fontWeight: '500', color: colors.descriptionText, },
    pillInput: { backgroundColor: colors.subContent, paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radii.md, color: colors.mainContent, fontSize: 16 },
    inputDisabled: { opacity: 0.9 },
    bulletList: { paddingLeft: spacing.lg, gap: spacing.sm },
    actionsRow: { flexDirection: 'row', gap: spacing.md, justifyContent: 'flex-end', alignItems: 'center' },
  });

  return { colors, gradients, typography, appStyles};
}

interface ThemeContextValue extends Theme { setMode: (mode: ThemeMode) => void; toggle: () => void; }
const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<React.PropsWithChildren<{ initialMode?: ThemeMode }>> = ({ initialMode = 'light', children }) => {
  const [mode, setMode] = useState<ThemeMode>(initialMode);


  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('userSettings');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.theme?.lightMode === false) setMode('dark');
        }
  } catch (e) { // ignore errors loading theme
  }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('userSettings');
        const next = saved ? JSON.parse(saved) : {};
        next.theme = { lightMode: mode === 'light' };
        await AsyncStorage.setItem('userSettings', JSON.stringify(next));
  } catch (e) { // ignore errors saving theme
  }
    })();
  }, [mode]);

  const value: ThemeContextValue = useMemo(() => {
    const slices = createSlices(mode);
    return {
      mode,
      colors: slices.colors,
      gradients: slices.gradients,
      spacing,
      radii,
      typography: slices.typography,
      appStyles: slices.appStyles,
      setMode,
      toggle: () => setMode(m => (m === 'light' ? 'dark' : 'light')),
    };
  }, [mode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme() { const ctx = useContext(ThemeContext); if (!ctx) throw new Error('useTheme must be used inside ThemeProvider'); return ctx; }
