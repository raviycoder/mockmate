import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, View } from 'react-native';
import { useTheme } from './ThemeContext';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  icon,
}) => {
  const { colors } = useTheme();

  const getStyles = () => {
    let buttonBg = colors.primary;
    let textColor = '#ffffff';
    let borderColor = 'transparent';

    if (variant === 'secondary') {
      buttonBg = colors.card;
      textColor = colors.primary;
      borderColor = colors.border;
    } else if (variant === 'danger') {
      buttonBg = colors.danger;
      textColor = '#ffffff';
    } else if (variant === 'ghost') {
      buttonBg = 'transparent';
      textColor = colors.primary;
    }

    if (disabled) {
      buttonBg = variant === 'ghost' ? 'transparent' : colors.border;
      textColor = colors.textSecondary;
      borderColor = 'transparent';
    }

    return { buttonBg, textColor, borderColor };
  };

  const { buttonBg, textColor, borderColor } = getStyles();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: buttonBg, borderColor: borderColor, borderWidth: variant === 'secondary' ? 1 : 0 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[styles.text, { color: textColor }, textStyle]}>{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
  },
  iconContainer: {
    marginRight: 8,
  },
});

export default Button;
