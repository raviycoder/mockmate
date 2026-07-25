import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from './ThemeContext';
import { Difficulty } from '../../types';

interface BadgeProps {
  label: string;
  type?: 'difficulty' | 'category' | 'status';
  difficulty?: Difficulty;
}

const Badge: React.FC<BadgeProps> = ({ label, type = 'category', difficulty }) => {
  const { colors, isDark } = useTheme();

  const getStyles = () => {
    let bg = colors.border;
    let text = colors.textSecondary;

    if (type === 'difficulty' && difficulty) {
      switch (difficulty) {
        case 'easy':
          bg = isDark ? '#065f4630' : '#d1fae5';
          text = colors.success;
          break;
        case 'medium':
          bg = isDark ? '#9a341230' : '#fef3c7';
          text = colors.warning;
          break;
        case 'hard':
          bg = isDark ? '#991b1b30' : '#fee2e2';
          text = colors.danger;
          break;
      }
    } else if (type === 'status') {
      bg = colors.primary + '20';
      text = colors.primary;
    } else {
      // category
      bg = isDark ? '#334155' : '#e2e8f0';
      text = colors.text;
    }

    return { bg, text };
  };

  const { bg, text } = getStyles();

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
});

export default Badge;
