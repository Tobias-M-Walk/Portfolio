import { StyleSheet } from 'react-native';
import { shadow } from 'react-native-paper';

export const colors_light = {

  //text
  primary:" #F5F5F5",
  mainContent: '#000000',
  subContent: '#FFFFFF',
  descriptionText: "#000000",

  //accent
  borderLight: "#F5F5F5",
  shadow: '#af7914ff',

  //background
  backgroundLight:"#F5F5F5",
  navCardBackground: 'rgba(16, 62, 88, 0.95)',
  cardBackground: '#B4C5E4',
  sectionBackground: '#BDCBE7',
  containerBackground: '#C5D1E9',
  progressBarBackground: '#A7C6ED',
  progressBarFill: '#3066BE',

  btnActive: '#435c797a',
  btnPrimary: '#3066BE',
  btnSecondary: '#A7C6ED',
  btnGhost: 'transparent',
  btnDanger: '#d9534f',
};

export const gradients_light = {
  header: ['#F5F5F5', '#B4C5E4'],
  content: ['#F5F5F5', '#B4C5E4'],
  background: ['#B4C5E4', '#F5F5F5'],
};

export const tokens = { colors_light, gradients_light };

export type Tokens = typeof tokens;
