const ollama = require('./ollama');
const ModelSelector = require('./modelSelector');

class TranslationService {
    static async detectLanguage(text) {
        // Use fast model for language detection
        const prompt = `Detect the language of this text and respond with ONLY the language name in English: "${text.substring(0, 200)}"`;

        const response = await ollama.chat(prompt, {
            model: ModelSelector.models.fast,
            temperature: 0.1,
            max_tokens: 10
        });

        return response.message.trim().toLowerCase();
    }

    static async translateWithContext(text, targetLang, context = {}) {
        const sourceLanguage = context.sourceLanguage || await this.detectLanguage(text);

        // Build context-aware prompt
        const contextPrompt = this.buildTranslationPrompt(text, sourceLanguage, targetLang, context);

        // Use appropriate model based on complexity
        const model = context.type === 'menu' || context.type === 'technical'
            ? ModelSelector.models.general
            : ModelSelector.models.fast;

        const response = await ollama.chat(contextPrompt, {
            model,
            temperature: 0.2, // Lower temperature for accurate translation
            max_tokens: 800
        });

        return this.parseTranslationResponse(response.message, text, targetLang);
    }

    static buildTranslationPrompt(text, sourceLang, targetLang, context) {
        let prompt = `Translate this ${context.type || 'text'} from ${sourceLang} to ${targetLang}:

"${text}"

Context: ${context.description || 'General translation'}`;

        // Add specific instructions based on context type
        switch (context.type) {
            case 'menu':
                prompt += `

This is from a restaurant menu. Provide:
1. Direct translation of each item
2. Brief description of unfamiliar dishes
3. Dietary information if relevant (vegetarian, allergens)
4. Approximate price range if mentioned

Format as a clear menu translation.`;
                break;

            case 'sign':
                prompt += `

This is from a street sign or public notice. Provide:
1. Direct translation
2. Cultural context if it's location-specific
3. Any actions required (if it's instructions/warnings)

Be clear and practical.`;
                break;

            case 'conversation':
                prompt += `

This is from a conversation. Provide:
1. Natural, conversational translation
2. Tone and politeness level
3. Cultural notes if phrases don't translate directly

Keep it natural and contextual.`;
                break;
        }

        prompt += `

Respond in JSON format:
{
  "translation": "...",
  "pronunciation": "...", 
  "cultural_notes": "...",
  "confidence": 0.95,
  "alternative_translations": ["...", "..."]
}`;

        return prompt;
    }

    static parseTranslationResponse(response, originalText, targetLang) {
        try {
            // Try to parse JSON response
            const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            const parsed = JSON.parse(cleanResponse);

            return {
                originalText,
                translation: parsed.translation,
                pronunciation: parsed.pronunciation || null,
                culturalNotes: parsed.cultural_notes || null,
                confidence: parsed.confidence || 0.8,
                alternativeTranslations: parsed.alternative_translations || [],
                targetLanguage: targetLang,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            // Fallback to simple text response
            return {
                originalText,
                translation: response,
                confidence: 0.7,
                targetLanguage: targetLang,
                timestamp: new Date().toISOString(),
                note: 'Parsed from text response'
            };
        }
    }

    static async translateConversation(messages, targetLang) {
        // Translate entire conversation context
        const conversationText = messages.map(msg =>
            `${msg.role}: ${msg.content}`
        ).join('\n');

        const prompt = `Translate this conversation to ${targetLang}, maintaining the flow and context:

${conversationText}

Provide natural, conversational translations that maintain the original meaning and tone.`;

        const response = await ollama.chat(prompt, {
            model: ModelSelector.models.general,
            temperature: 0.3
        });

        return response.message;
    }

    // Real-time translation for chat
    static async translateMessage(message, userLang, targetLang) {
        const context = {
            type: 'conversation',
            description: `Travel-related conversation translation from ${userLang} to ${targetLang}`
        };

        return await this.translateWithContext(message, targetLang, context);
    }
}

module.exports = TranslationService;