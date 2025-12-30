import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Image,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { useImageAnalysis } from '@fastshot/ai';
import { useLanguage } from '@/context/LanguageContext';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '@/constants/theme';

interface AIAnalysis {
  detected: string;
  urgency: 'Low' | 'Medium' | 'High';
  suggestedAction: string;
}

export default function ReportIssueScreen() {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);

  const { analyzeImage, isLoading: isAnalyzing } = useImageAnalysis({
    onSuccess: (result) => {
      // Parse the AI response to extract structured data
      parseAIResponse(result);
    },
    onError: (error) => {
      console.error('AI Analysis error:', error);
      Alert.alert(t.reportIssue.analysisFailed, t.reportIssue.analysisError);
    },
  });

  const parseAIResponse = (response: string) => {
    // Extract detected object
    let detected = 'Issue detected';
    let urgency: 'Low' | 'Medium' | 'High' = 'Medium';
    let suggestedAction = 'Contact building management';

    // Simple parsing logic - in production, this would be more sophisticated
    const lowerResponse = response.toLowerCase();

    // Detect urgency keywords
    if (
      lowerResponse.includes('danger') ||
      lowerResponse.includes('broken') ||
      lowerResponse.includes('fallen') ||
      lowerResponse.includes('safety') ||
      lowerResponse.includes('emergency')
    ) {
      urgency = 'High';
      suggestedAction = 'Notify Groundskeeping immediately';
    } else if (
      lowerResponse.includes('damage') ||
      lowerResponse.includes('leak') ||
      lowerResponse.includes('crack')
    ) {
      urgency = 'Medium';
      suggestedAction = 'Submit maintenance request';
    } else {
      urgency = 'Low';
      suggestedAction = 'Report to community board';
    }

    // Extract what was detected
    if (lowerResponse.includes('tree')) {
      detected = 'Fallen Tree Branch';
    } else if (lowerResponse.includes('light') || lowerResponse.includes('lamp')) {
      detected = 'Broken Light Fixture';
    } else if (lowerResponse.includes('gate') || lowerResponse.includes('fence')) {
      detected = 'Damaged Gate/Fence';
    } else if (lowerResponse.includes('road') || lowerResponse.includes('pavement')) {
      detected = 'Road Damage';
    } else {
      // Try to extract the first noun or key phrase
      detected = response.split('.')[0].substring(0, 50);
    }

    setAiAnalysis({
      detected,
      urgency,
      suggestedAction,
    });
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert(t.reportIssue.permissionRequired, t.reportIssue.libraryPermission);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      setAiAnalysis(null);

      // Analyze the image with AI
      const languageInstruction = language === 'mk'
        ? 'Respond in Macedonian (Macedonian Cyrillic script).'
        : language === 'sq'
        ? 'Respond in Albanian.'
        : 'Respond in English.';

      await analyzeImage({
        imageUrl: uri,
        prompt: `Analyze this image and describe what issue or problem you see. Focus on identifying any safety hazards, broken infrastructure, or maintenance issues. Describe the severity and what action should be taken. ${languageInstruction}`,
      });
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert(t.reportIssue.permissionRequired, t.reportIssue.cameraPermission);
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      setAiAnalysis(null);

      // Analyze the image with AI
      const languageInstruction = language === 'mk'
        ? 'Respond in Macedonian (Macedonian Cyrillic script).'
        : language === 'sq'
        ? 'Respond in Albanian.'
        : 'Respond in English.';

      await analyzeImage({
        imageUrl: uri,
        prompt: `Analyze this image and describe what issue or problem you see. Focus on identifying any safety hazards, broken infrastructure, or maintenance issues. Describe the severity and what action should be taken. ${languageInstruction}`,
      });
    }
  };

  const handleSubmit = () => {
    if (!imageUri) {
      Alert.alert(t.reportIssue.missingPhoto, t.reportIssue.uploadPhotoPrompt);
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert(
      t.reportIssue.reportSubmitted,
      t.reportIssue.reportSuccess,
      [
        {
          text: t.common.ok,
          onPress: () => router.back(),
        },
      ]
    );
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'High':
        return Colors.error;
      case 'Medium':
        return Colors.warmAmber;
      default:
        return Colors.communityGreen;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.title}>{t.reportIssue.title}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Image Upload */}
        {imageUri ? (
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUri }} style={styles.image} />
            <TouchableOpacity
              style={styles.changeImageButton}
              onPress={() => {
                setImageUri(null);
                setAiAnalysis(null);
              }}
            >
              <Ionicons name="close-circle" size={32} color={Colors.white} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.uploadContainer}>
            <Ionicons name="camera-outline" size={48} color={Colors.gray400} />
            <Text style={styles.uploadText}>{t.reportIssue.uploadPhoto}</Text>
            <View style={styles.uploadButtons}>
              <TouchableOpacity style={styles.uploadButton} onPress={takePhoto}>
                <Ionicons name="camera" size={20} color={Colors.white} />
                <Text style={styles.uploadButtonText}>{t.reportIssue.takePhoto}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                <Ionicons name="images" size={20} color={Colors.white} />
                <Text style={styles.uploadButtonText}>{t.reportIssue.chooseFromLibrary}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* AI Analysis */}
        {isAnalyzing && (
          <View style={styles.analysisCard}>
            <View style={styles.analysisHeader}>
              <Ionicons name="analytics" size={24} color={Colors.communityGreen} />
              <Text style={styles.analysisTitle}>Newell AI</Text>
            </View>
            <Text style={styles.analysisSubtitle}>{t.reportIssue.analyzing}</Text>
            <ActivityIndicator
              size="large"
              color={Colors.communityGreen}
              style={styles.loader}
            />
          </View>
        )}

        {aiAnalysis && (
          <View style={styles.analysisCard}>
            <View style={styles.analysisHeader}>
              <Ionicons name="checkmark-circle" size={24} color={Colors.communityGreen} />
              <Text style={styles.analysisTitle}>Newell AI</Text>
            </View>
            <Text style={styles.analysisSubtitle}>{t.reportIssue.analysisComplete}</Text>

            <View style={styles.analysisResults}>
              <View style={styles.resultRow}>
                <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                <Text style={styles.resultLabel}>{t.reportIssue.detected}:</Text>
                <Text style={styles.resultValue}>{aiAnalysis.detected}</Text>
              </View>

              <View style={styles.resultRow}>
                <Ionicons
                  name="warning"
                  size={20}
                  color={getUrgencyColor(aiAnalysis.urgency)}
                />
                <Text style={styles.resultLabel}>{t.reportIssue.urgency}:</Text>
                <Text
                  style={[
                    styles.resultValue,
                    { color: getUrgencyColor(aiAnalysis.urgency) },
                  ]}
                >
                  {aiAnalysis.urgency === 'High' ? t.reportIssue.high : aiAnalysis.urgency === 'Medium' ? t.reportIssue.medium : t.reportIssue.low} {aiAnalysis.urgency === 'High' && `(${t.reportIssue.safetyHazard})`}
                </Text>
              </View>

              <View style={styles.resultRow}>
                <Ionicons name="bulb" size={20} color={Colors.communityGreen} />
                <Text style={styles.resultLabel}>{t.reportIssue.suggestedAction}:</Text>
                <Text style={styles.resultValue}>{aiAnalysis.suggestedAction}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Additional Details */}
        {imageUri && (
          <View style={styles.detailsCard}>
            <Text style={styles.sectionTitle}>{t.reportIssue.additionalDetails}</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t.reportIssue.issueTitle}</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder={t.reportIssue.titlePlaceholder}
                placeholderTextColor={Colors.gray400}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>{t.reportIssue.description}</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder={t.reportIssue.descriptionPlaceholder}
                placeholderTextColor={Colors.gray400}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>
        )}

        {/* Submit Button */}
        {imageUri && (
          <TouchableOpacity
            style={[
              styles.submitButton,
              (!aiAnalysis || isAnalyzing) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!aiAnalysis || isAnalyzing}
          >
            <Text style={styles.submitButtonText}>{t.reportIssue.submit}</Text>
          </TouchableOpacity>
        )}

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
  imageContainer: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: BorderRadius.lg,
  },
  changeImageButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: BorderRadius.full,
  },
  uploadContainer: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  uploadText: {
    fontSize: Typography.fontSize.base,
    color: Colors.textSecondary,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.communityGreen,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  uploadButtonText: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.white,
  },
  analysisCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  analysisHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  analysisTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: 'bold',
    color: Colors.text,
  },
  analysisSubtitle: {
    fontSize: Typography.fontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  loader: {
    marginVertical: Spacing.md,
  },
  analysisResults: {
    gap: Spacing.md,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  resultLabel: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.text,
    minWidth: 80,
  },
  resultValue: {
    flex: 1,
    fontSize: Typography.fontSize.sm,
    color: Colors.text,
  },
  detailsCard: {
    backgroundColor: Colors.white,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.md,
  },
  sectionTitle: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: Typography.fontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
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
  textArea: {
    height: 100,
  },
  submitButton: {
    backgroundColor: Colors.communityGreen,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  submitButtonDisabled: {
    backgroundColor: Colors.gray300,
  },
  submitButtonText: {
    fontSize: Typography.fontSize.base,
    fontWeight: '600',
    color: Colors.white,
  },
});
