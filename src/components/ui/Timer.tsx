import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from './ThemeContext';
import { Ionicons } from '@expo/vector-icons';

interface TimerProps {
  duration?: number; // In seconds. If provided, countdown. If omitted, count up.
  onTimeUp?: () => void;
  isRunning: boolean;
  style?: any;
}

const Timer: React.FC<TimerProps> = ({ duration, onTimeUp, isRunning, style }) => {
  const { colors, isDark } = useTheme();
  const [seconds, setSeconds] = useState(duration !== undefined ? duration : 0);

  useEffect(() => {
    if (duration !== undefined) {
      setSeconds(duration);
    } else {
      setSeconds(0);
    }
  }, [duration]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isRunning) {
      interval = setInterval(() => {
        setSeconds((prev) => {
          if (duration !== undefined) {
            // Countdown
            if (prev <= 1) {
              if (interval) clearInterval(interval);
              return 0;
            }
            return prev - 1;
          } else {
            // Count up
            return prev + 1;
          }
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, duration]);

  // Handle countdown complete side-effect outside the state updater
  useEffect(() => {
    if (duration !== undefined && seconds === 0 && isRunning) {
      if (onTimeUp) {
        onTimeUp();
      }
    }
  }, [seconds, duration, isRunning, onTimeUp]);

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isWarningTime = duration !== undefined && seconds <= 10;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isWarningTime ? colors.danger + '15' : isDark ? '#1e293b' : '#f1f5f9',
          borderColor: isWarningTime ? colors.danger : colors.border,
        },
        style,
      ]}
    >
      <Ionicons
        name="time-outline"
        size={20}
        color={isWarningTime ? colors.danger : colors.primary}
        style={styles.icon}
      />
      <Text
        style={[
          styles.text,
          {
            color: isWarningTime ? colors.danger : colors.text,
            fontWeight: isWarningTime ? '800' : '600',
          },
        ]}
      >
        {formatTime(seconds)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    alignSelf: 'center',
  },
  icon: {
    marginRight: 6,
  },
  text: {
    fontSize: 16,
    fontFamily: 'System',
  },
});

export default Timer;
