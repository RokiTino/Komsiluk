import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { moderateContent, getSuggestionForImprovement } from '@/utils/aiModeration';
import { useLanguage } from '@/context/LanguageContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/theme';

export default function CreatePostScreen() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [content, setContent] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [moderationFeedback, setModerationFeedback] = useState<{
    isApproved: boolean;
    reason?: string;
    suggestion?: string;
  } | null>(null);

  const handleCheckContent = async () => {
    if (!content.trim()) {
      Alert.alert(t.createPost.emptyPost, t.createPost.enterContent);
      return;
    }

    setIsChecking(true);
    setModerationFeedback(null);

    try {
      const result = await moderateContent(content, language);
      setModerationFeedback(result);

      if (result.isApproved) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    } catch {
      Alert.alert(t.common.error, t.createPost.checkError);
    } finally {
      setIsChecking(false);
    }
  };

  const handleUseSuggestion = async () => {
    if (!moderationFeedback?.suggestion) return;

    setIsChecking(true);
    try {
      const improved = await getSuggestionForImprovement(content, language);
      setContent(improved);
      setModerationFeedback(null);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {
      Alert.alert(t.common.error, t.createPost.suggestionError);
    } finally {
      setIsChecking(false);
    }
  };

  const handlePost = () => {
    if (!moderationFeedback?.isApproved) {
      Alert.alert(
        t.createPost.contentNotApproved,
        t.createPost.checkBeforePosting
      );
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(t.createPost.postSuccess, t.createPost.postPublished, [
      {
        text: t.common.ok,
        onPress: () => router.back(),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{t.createPost.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.inputCard}>
          <TextInput
            style={styles.textArea}
            value={content}
            onChangeText={(text) => {
              setContent(text);
              setModerationFeedback(null);
            }}
            placeholder={t.createPost.placeholder}
            placeholderTextColor={Colors.gray400}
            multiline
            numberOfLines={8}
            textAlignVertical="top"
          />

          <View style={styles.helperContainer}>
            <Ionicons name="shield-checkmark" size={16} color={Colors.communityGreen} />
            <Text style={styles.helperText}>
              {t.createPost.helperText}
            </Text>
          </View>
        </View>

        {/* AI Moderation Check */}
        {isChecking && (
          <View style={styles.checkingCard}>
            <ActivityIndicator size="small" color={Colors.communityGreen} />
            <Text style={styles.checkingText}>{t.createPost.checking}</Text>
          </View>
        )}

        {/* Moderation Result */}
        {moderationFeedback && (
          <View
            style={[
              styles.resultCard,
              moderationFeedback.isApproved
                ? styles.resultCardApproved
                : styles.resultCardRejected,
            ]}
          >
            <View style={styles.resultHeader}>
              <Ionicons
                name={moderationFeedback.isApproved ? 'checkmark-circle' : 'alert-circle'}
                size={24}
                color={moderationFeedback.isApproved ? Colors.success : Colors.warmAmber}
              />
              <Text style={styles.resultTitle}>
                {moderationFeedback.isApproved ? t.createPost.contentApproved : t.createPost.needsImprovement}
              </Text>
            </View>

            {moderationFeedback.reason && (
              <Text style={styles.resultReason}>{moderationFeedback.reason}</Text>
            )}

            {moderationFeedback.suggestion && (
              <>
                <Text style={styles.suggestionLabel}>{t.createPost.aiSuggestion}:</Text>
                <Text style={styles.suggestionText}>{moderationFeedback.suggestion}</Text>
                <TouchableOpacity style={styles.useSuggestionButton} onPress={handleUseSuggestion}>
                  <Text style={styles.useSuggestionText}>{t.createPost.useSuggestion}</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.checkButton, isChecking && styles.buttonDisabled]}
            onPress={handleCheckContent}
            disabled={isChecking}
          >
            <Ionicons name="shield-checkmark" size={20} color={Colors.white} />
            <Text style={styles.buttonText}>{t.createPost.checkWithAI}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.postButton,
              (!moderationFeedback?.isApproved || isChecking) && styles.buttonDisabled,
            ]}
            onPress={handlePost}
            disabled={!moderationFeedback?.isApproved || isChecking}
          >
            <Text style={styles.buttonText}>{t.createPost.postToCommunity}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
  backButton: {
    padding: Spacing.xs,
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
  inputCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  textArea: {
    fontSize: Typography.fontSize.base,
    color: Colors.text,
    minHeight: 150,
    marginBottom: Spacing.sm,
  },
  helperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  helperText: {
    fontSize: Typography.fontSize.xs,
    color: Colors.textSecondary,
    flex: 1,
  },
  checkingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  checkingText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
  },
  resultCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  resultCardApproved: {
    borderWidth: 2,
    borderColor: Colors.success,
    backgroundColor: '#F0FDF4',
  },
  resultCardRejected: {
    borderWidth: 2,
    borderColor: Colors.warmAmber,
    backgroundColor: '#FEF3E2',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  resultTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: 'bold',
    color: Colors.text,
  },
  resultReason: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  suggestionLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  suggestionText: {
    fontSize: Typography.fontSize.sm,
    color: Colors.text,
    backgroundColor: Colors.white,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  useSuggestionButton: {
    backgroundColor: Colors.communityGreen,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  useSuggestionText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.white,
  },
  buttonContainer: {
    gap: Spacing.sm,
    marginTop: 'auto',
  },
  checkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.communityGreen,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  postButton: {
    backgroundColor: Colors.communityGreenDark,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: Colors.gray300,
  },
  buttonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.white,
  },
});
