import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useUser } from '@/context/UserContext';
import { useLanguage, Language } from '@/context/LanguageContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/theme';

export default function ProfileScreen() {
  const { userProfile, updateUserProfile } = useUser();
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [apartmentNumber, setApartmentNumber] = useState(userProfile?.apartmentNumber || '');
  const [vehicleCount, setVehicleCount] = useState(userProfile?.vehicleCount.toString() || '0');

  const handleSave = async () => {
    try {
      await updateUserProfile({
        apartmentNumber: apartmentNumber.trim(),
        vehicleCount: parseInt(vehicleCount) || 0,
        neighborhood: userProfile?.neighborhood || 'Willow Creek Apts',
      });
      setIsEditing(false);
      Alert.alert(t.profile.success, t.profile.profileUpdated);
    } catch {
      Alert.alert(t.profile.error, t.profile.failedToUpdate);
    }
  };

  const handleCancel = () => {
    setApartmentNumber(userProfile?.apartmentNumber || '');
    setVehicleCount(userProfile?.vehicleCount.toString() || '0');
    setIsEditing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.profile.title}</Text>
        {!isEditing && (
          <TouchableOpacity onPress={() => setIsEditing(true)}>
            <Ionicons name="create-outline" size={24} color={Colors.communityGreen} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Info Card */}
        <View style={styles.card}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={40} color={Colors.white} />
            </View>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.label}>{t.profile.apartmentNumber}</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={apartmentNumber}
                onChangeText={setApartmentNumber}
                placeholder={t.setup.apartmentPlaceholder}
                placeholderTextColor={Colors.gray400}
              />
            ) : (
              <Text style={styles.value}>{userProfile?.apartmentNumber || t.profile.notSet}</Text>
            )}
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.label}>{t.profile.vehicleCount}</Text>
            {isEditing ? (
              <TextInput
                style={styles.input}
                value={vehicleCount}
                onChangeText={setVehicleCount}
                placeholder="0"
                keyboardType="number-pad"
                placeholderTextColor={Colors.gray400}
              />
            ) : (
              <Text style={styles.value}>{userProfile?.vehicleCount || 0}</Text>
            )}
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.label}>{t.profile.neighborhood}</Text>
            <Text style={styles.value}>{userProfile?.neighborhood || 'Willow Creek Apts'}</Text>
          </View>

          {isEditing && (
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
                <Text style={styles.cancelButtonText}>{t.profile.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                <Text style={styles.saveButtonText}>{t.profile.saveChanges}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Statistics */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>{t.profile.communityActivity}</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>{t.profile.posts}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>3</Text>
              <Text style={styles.statLabel}>{t.profile.toolsShared}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>8</Text>
              <Text style={styles.statLabel}>{t.profile.carpoolTrips}</Text>
            </View>
          </View>
        </View>

        {/* Language Selector */}
        <View style={styles.languageCard}>
          <Text style={styles.sectionTitle}>{t.profile.language}</Text>
          <View style={styles.languageOptions}>
            {[
              { code: 'mk', label: t.languages.macedonian },
              { code: 'sq', label: t.languages.albanian },
              { code: 'en', label: t.languages.english },
            ].map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageOption,
                  language === lang.code && styles.languageOptionActive,
                ]}
                onPress={() => setLanguage(lang.code as Language)}
              >
                <Text
                  style={[
                    styles.languageText,
                    language === lang.code && styles.languageTextActive,
                  ]}
                >
                  {lang.label}
                </Text>
                {language === lang.code && (
                  <Ionicons name="checkmark-circle" size={20} color={Colors.communityGreen} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Menu Options */}
        <View style={styles.menuCard}>
          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/report-issue')}>
            <Ionicons name="warning-outline" size={24} color={Colors.text} />
            <Text style={styles.menuText}>{t.profile.reportIssue}</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.gray400} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="notifications-outline" size={24} color={Colors.text} />
            <Text style={styles.menuText}>{t.profile.notificationSettings}</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.gray400} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="shield-checkmark-outline" size={24} color={Colors.text} />
            <Text style={styles.menuText}>{t.profile.privacySafety}</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.gray400} />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="help-circle-outline" size={24} color={Colors.text} />
            <Text style={styles.menuText}>{t.profile.helpSupport}</Text>
            <Ionicons name="chevron-forward" size={20} color={Colors.gray400} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: Typography.fontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
  },
  content: {
    flex: 1,
    padding: Spacing.md,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.communityGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoSection: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  value: {
    fontSize: Typography.fontSize.base,
    color: Colors.text,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    fontSize: Typography.fontSize.base,
    color: Colors.text,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
  },
  saveButton: {
    flex: 1,
    backgroundColor: Colors.communityGreen,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  saveButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.white,
  },
  statsCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  statsTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.fontSize['2xl'],
    fontWeight: 'bold',
    color: Colors.communityGreen,
  },
  statLabel: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  menuCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    ...Shadows.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  menuText: {
    flex: 1,
    fontSize: Typography.fontSize.base,
    color: Colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  languageCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  languageOptions: {
    gap: Spacing.sm,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  languageOptionActive: {
    borderColor: Colors.communityGreen,
    backgroundColor: Colors.communityGreenLight,
  },
  languageText: {
    fontSize: Typography.fontSize.base,
    color: Colors.text,
  },
  languageTextActive: {
    fontWeight: '600',
    color: Colors.communityGreen,
  },
});
