import { generateText } from '@fastshot/ai';
import type { Language } from '@/context/LanguageContext';

export interface ModerationResult {
  isApproved: boolean;
  reason?: string;
  suggestion?: string;
}

const languageInstructions = {
  mk: 'Respond in Macedonian (Macedonian Cyrillic script)',
  sq: 'Respond in Albanian',
  en: 'Respond in English',
};

/**
 * Moderate text content using Newell AI to ensure community guidelines
 * @param content The text content to moderate
 * @param language The user's selected language
 * @returns ModerationResult with approval status and feedback
 */
export async function moderateContent(
  content: string,
  language: Language = 'en'
): Promise<ModerationResult> {
  if (!content || content.trim().length === 0) {
    return {
      isApproved: false,
      reason: 'Content cannot be empty',
    };
  }

  try {
    const prompt = `You are a community content moderator for a neighborhood app called Комшилук (Komshiluk). Analyze the following message and determine if it maintains a friendly and helpful tone appropriate for a community setting.

Message: "${content}"

Evaluate based on:
1. Is the tone friendly and respectful?
2. Is it helpful to the community?
3. Does it avoid offensive language, personal attacks, or inappropriate content?
4. Is it constructive rather than purely negative?

${languageInstructions[language]}.

Respond in this exact format:
APPROVED: [YES or NO]
REASON: [Brief explanation if not approved]
SUGGESTION: [How to improve the message if not approved, otherwise leave blank]`;

    const response = await generateText({ prompt });

    // Parse the AI response
    const approvedMatch = response.match(/APPROVED:\s*(YES|NO)/i);
    const reasonMatch = response.match(/REASON:\s*(.+?)(?=SUGGESTION:|$)/is);
    const suggestionMatch = response.match(/SUGGESTION:\s*(.+?)$/is);

    const isApproved = approvedMatch?.[1]?.toUpperCase() === 'YES';
    const reason = reasonMatch?.[1]?.trim();
    const suggestion = suggestionMatch?.[1]?.trim();

    return {
      isApproved,
      reason: isApproved ? undefined : reason || 'Content does not meet community guidelines',
      suggestion: isApproved ? undefined : suggestion,
    };
  } catch (error) {
    console.error('Error moderating content:', error);
    // In case of error, allow the content but log the error
    return {
      isApproved: true,
      reason: undefined,
    };
  }
}

/**
 * Get AI suggestions for improving a post
 * @param content The original content
 * @param language The user's selected language
 * @returns Improved version of the content
 */
export async function getSuggestionForImprovement(
  content: string,
  language: Language = 'en'
): Promise<string> {
  try {
    const prompt = `Rewrite the following message to make it more friendly, helpful, and appropriate for a neighborhood community app called Комшилук (Komshiluk). Keep the core message but improve the tone.

${languageInstructions[language]}.

Original: "${content}"

Improved version:`;

    const response = await generateText({ prompt });
    return response.trim();
  } catch (error) {
    console.error('Error getting suggestion:', error);
    return content;
  }
}
