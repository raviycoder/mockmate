import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, Dimensions, Animated, Easing } from 'react-native';
import { useTheme } from './ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import Button from './Button';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ConfettiProps {
  x: number;
  y: number;
  color: string;
  delay: number;
}

const ConfettiParticle: React.FC<ConfettiProps> = ({ x, y, color, delay }) => {
  const posY = useRef(new Animated.Value(-50)).current;
  const posX = useRef(new Animated.Value(x)).current;
  const rotation = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animations = Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(posY, {
        toValue: SCREEN_HEIGHT + 50,
        duration: 2000 + Math.random() * 1000,
        delay,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        useNativeDriver: true,
      }),
      Animated.timing(posX, {
        toValue: x + (Math.random() - 0.5) * 150,
        duration: 2500,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(rotation, {
        toValue: 1,
        duration: 2500,
        delay,
        useNativeDriver: true,
      }),
    ]);
    animations.start();

    return () => animations.stop();
  }, []);

  const rotateInterpolation = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${360 + Math.random() * 720}deg`],
  });

  return (
    <Animated.View
      style={[
        styles.confetti,
        {
          backgroundColor: color,
          transform: [
            { translateY: posY },
            { translateX: posX },
            { rotate: rotateInterpolation },
            { scale },
          ],
        },
      ]}
    />
  );
};

interface AchievementCelebrationProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
}

const AchievementCelebration: React.FC<AchievementCelebrationProps> = ({
  visible,
  title = 'Interview Completed!',
  subtitle = 'Great job keeping up your practice streak. You are getting closer to your dream job!',
  onClose,
}) => {
  const { colors } = useTheme();
  const [particles, setParticles] = useState<any[]>([]);

  // Animation values
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.3)).current;
  const cardTranslateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const trophyRotation = useRef(new Animated.Value(0)).current;

  const trophyRotateInterpolation = trophyRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  useEffect(() => {
    if (visible) {
      // Generate particles
      const colorsList = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];
      const newParticles = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        x: Math.random() * SCREEN_WIDTH,
        color: colorsList[Math.floor(Math.random() * colorsList.length)],
        delay: Math.random() * 500,
      }));
      setParticles(newParticles);

      // Animate card in
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 0.7,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(cardTranslateY, {
          toValue: 0,
          damping: 15,
          useNativeDriver: true,
        }),
        Animated.spring(cardScale, {
          toValue: 1,
          damping: 12,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(500),
          Animated.spring(trophyRotation, {
            toValue: 1,
            damping: 10,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(overlayOpacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(cardTranslateY, {
          toValue: SCREEN_HEIGHT,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(cardScale, {
          toValue: 0.3,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        trophyRotation.setValue(0);
      });
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill}>
      {/* Background Mask */}
      <Animated.View style={[styles.overlay, { opacity: overlayOpacity, backgroundColor: '#000' }]} />

      {/* Confetti Rain */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {particles.map((p) => (
          <ConfettiParticle key={p.id} x={p.x} y={-20} color={p.color} delay={p.delay} />
        ))}
      </View>

      {/* Celebration Card */}
      <View style={styles.contentContainer} pointerEvents="box-none">
        <Animated.View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              transform: [
                { translateY: cardTranslateY },
                { scale: cardScale },
              ],
            },
          ]}
        >
          <Animated.View
            style={[
              styles.trophyWrapper,
              { transform: [{ rotate: trophyRotateInterpolation }] },
            ]}
          >
            <Ionicons name="trophy" size={80} color="#f59e0b" />
          </Animated.View>

          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>

          <Button title="Awesome!" onPress={onClose} style={styles.button} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 12,
    borderRadius: 2,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '90%',
    maxWidth: 360,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 10,
  },
  trophyWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f59e0b15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    width: '100%',
  },
});

export default AchievementCelebration;
