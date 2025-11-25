import { StyleSheet } from 'react-native';
import { black } from 'react-native-paper/lib/typescript/styles/themes/v2/colors';


export const colors_dark = {
  //text
  primary: "#280137",
  mainContent: "#FFFFFFFF",
  subContent: "#000000",
  descriptionText: "#ffffffcc",

  //accent
  borderLight: "#10070F",
  shadow: '#ff74efff',
  
  //background
  backgroundLight: "#10070F",
  navCardBackground: "#9b17aaff",
  cardBackground: "#0A050F",
  sectionBackground: "#0B0511",
  containerBackground: "#0C0613",
  progressBarBackground: "#0D0715",
  progressBarFill: '#3066BE',

  btnActive: '#435c797a',
  btnPrimary: '#000000ff',
  btnSecondary: '#ffffff80',
  btnGhost: 'transparent',
  btnDanger: '#d9534f',
};

export const gradients_dark = {
  header: ["#10070F", "#110A1B"],
  content: ["#10070F", "#110A1B"],
  background: ["#110A1B","#10070F"],
};

export const tokens = { colors_dark, gradients_dark };

export type Tokens = typeof tokens;
