export const Colors = {
  // Backgrounds
  fridgeEnamel: '#FFFDF0',
  fridgeMint: '#E2F4C5',

  // Post-it types
  choreYellow: '#FFF44F',
  shoppingPink: '#FF69B4',
  projectBlue: '#00BFFF',
  mealsOrange: '#FFA040',

  // UI
  stroke: '#1E1E1E',
  completionRed: '#FF2400',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const Typography = {
  header: 'FredokaOne_400Regular',
  body: 'PermanentMarker_400Regular',
} as const;

export const Borders = {
  width: 3,
  radius: 24,
  color: Colors.stroke,
} as const;

export const Shadows = {
  postIt: {
    shadowColor: Colors.black,
    shadowOffset: { width: 6, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 6,
  },
} as const;
