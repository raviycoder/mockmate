/**
 * ScreenWrapper — Production-grade safe-area container.
 *
 * USAGE RULES (read before adding a new screen):
 *
 *  1. Stack screens with a CUSTOM header (headerShown: false in AppNavigator Stack):
 *       <ScreenWrapper>…</ScreenWrapper>
 *     → Insets: top + bottom + sides (full safe area)
 *
 *  2. Tab screens OR stack screens where React Navigation renders the header:
 *       <ScreenWrapper edges={['bottom', 'left', 'right']}>…</ScreenWrapper>
 *     → Skip top — the navigator header already accounts for the status bar.
 *
 * WHY: SafeAreaView from 'react-native' is unreliable once SafeAreaProvider is
 * present. Always import from 'react-native-safe-area-context' instead.
 */

import React from 'react';
import { StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { SafeAreaView, Edge } from 'react-native-safe-area-context';
import { useTheme } from './ThemeContext';

interface ScreenWrapperProps {
  children: React.ReactNode;
  /**
   * Which edges to inset.
   * Default: all four edges ['top','bottom','left','right']
   * For tab-navigator screens: ['bottom','left','right']
   */
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}

const ScreenWrapper: React.FC<ScreenWrapperProps> = ({ children, edges, style }) => {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.root, { backgroundColor: colors.background }, style]}
    >
      {children}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default ScreenWrapper;
