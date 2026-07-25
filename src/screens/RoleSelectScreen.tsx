import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../components/ui/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { setUserRole, setOnboardingComplete } from '../storage/preferences';
import { Role } from '../types';
import Button from '../components/ui/Button';

type Props = NativeStackScreenProps<RootStackParamList, 'RoleSelect'>;

interface RoleOption {
  key: Role;
  title: string;
  desc: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const ROLES: RoleOption[] = [
  {
    key: 'frontend',
    title: 'Frontend Developer',
    desc: 'Focus on UI, HTML/CSS, JavaScript, React, state management, and user interfaces.',
    icon: 'logo-react',
    color: '#6366f1',
  },
  {
    key: 'backend',
    title: 'Backend Developer',
    desc: 'Focus on Node.js, databases, REST/GraphQL APIs, systems architecture, and logic.',
    icon: 'server-outline',
    color: '#10b981',
  },
  {
    key: 'fullstack',
    title: 'Full Stack Developer',
    desc: 'Practice questions spanning both frontend user interfaces and backend API systems.',
    icon: 'layers-outline',
    color: '#f59e0b',
  },
];

const RoleSelectScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    if (!selectedRole) return;
    setLoading(true);
    try {
      await setUserRole(selectedRole);
      await setOnboardingComplete(true);
      
      // Reset the navigation state to prevent going back to Onboarding/RoleSelect
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.heading, { color: colors.text }]}>What role are you preparing for?</Text>
        <Text style={[styles.subheading, { color: colors.textSecondary }]}>
          We will customize your mock interview questions and practice topics based on this selection.
        </Text>

        <View style={styles.optionsList}>
          {ROLES.map((role) => {
            const isSelected = selectedRole === role.key;
            return (
              <TouchableOpacity
                key={role.key}
                activeOpacity={0.8}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: isSelected ? role.color : colors.border,
                    borderWidth: isSelected ? 2.5 : 1,
                  },
                ]}
                onPress={() => setSelectedRole(role.key)}
              >
                <View style={[styles.iconWrapper, { backgroundColor: role.color + '15' }]}>
                  <Ionicons name={role.icon} size={28} color={role.color} />
                </View>
                <View style={styles.cardText}>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>{role.title}</Text>
                  <Text style={[styles.optionDesc, { color: colors.textSecondary }]}>{role.desc}</Text>
                </View>
                {isSelected && (
                  <View style={[styles.checkCircle, { backgroundColor: role.color }]}>
                    <Ionicons name="checkmark" size={14} color="#ffffff" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Continue to Dashboard"
          onPress={handleContinue}
          disabled={!selectedRole}
          loading={loading}
          style={styles.continueButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
    paddingTop: 60,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 32,
    marginBottom: 8,
  },
  subheading: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 30,
  },
  optionsList: {
    gap: 16,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardText: {
    flex: 1,
    paddingRight: 10,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  optionDesc: {
    fontSize: 12,
    lineHeight: 16,
  },
  checkCircle: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    paddingBottom: 40,
    paddingTop: 16,
  },
  continueButton: {
    width: '100%',
  },
});

export default RoleSelectScreen;
