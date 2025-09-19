// Smart model selection based on query complexity and context
class ModelSelector {
    static models = {
        fast: 'mistral',           // Quick responses, simple queries
        general: 'llama2',         // Balanced performance
        complex: 'llama2:13b',     // Detailed analysis, complex queries
        technical: 'codellama',    // Technical/coding questions
        creative: 'vicuna'         // Creative writing, stories
    };

    static selectModel(message, context, userHistory = []) {
        const analysis = this.analyzeQuery(message, context);

        // Real-time companion mode - prioritize speed
        if (context.mode === 'companion') {
            return this.models.fast;
        }

        // Complex analysis requests
        if (analysis.complexity === 'high') {
            return this.models.complex;
        }

        // Technical queries
        if (analysis.isTechnical) {
            return this.models.technical;
        }

        // Creative requests (stories, trip narratives)
        if (analysis.isCreative) {
            return this.models.creative;
        }

        // Default to general model
        return this.models.general;
    }

    static analyzeQuery(message, context) {
        const lowerMessage = message.toLowerCase();
        const wordCount = message.split(' ').length;

        // Complexity indicators
        const complexKeywords = [
            'analyze', 'compare', 'detailed', 'comprehensive', 'research',
            'explain in detail', 'break down', 'deep dive', 'thorough'
        ];

        const technicalKeywords = [
            'api', 'code', 'programming', 'technical', 'debug', 'error',
            'implementation', 'architecture', 'database', 'server'
        ];

        const creativeKeywords = [
            'story', 'narrative', 'creative', 'imagine', 'write about',
            'describe the experience', 'paint a picture', 'tell me about'
        ];

        const isComplex = complexKeywords.some(kw => lowerMessage.includes(kw)) ||
            wordCount > 50;

        const isTechnical = technicalKeywords.some(kw => lowerMessage.includes(kw));

        const isCreative = creativeKeywords.some(kw => lowerMessage.includes(kw)) ||
            context.mode === 'memory'; // Memory mode often needs creative responses

        return {
            complexity: isComplex ? 'high' : 'normal',
            isTechnical,
            isCreative,
            wordCount,
            estimatedTokens: wordCount * 1.3 // Rough token estimation
        };
    }

    static getModelCapabilities(modelName) {
        const capabilities = {
            'mistral': {
                speed: 'fast',
                quality: 'good',
                contextWindow: 4096,
                bestFor: ['quick responses', 'simple queries', 'real-time chat']
            },
            'llama2': {
                speed: 'medium',
                quality: 'excellent',
                contextWindow: 4096,
                bestFor: ['general travel advice', 'trip planning', 'balanced responses']
            },
            'llama2:13b': {
                speed: 'slow',
                quality: 'excellent',
                contextWindow: 4096,
                bestFor: ['complex analysis', 'detailed planning', 'research']
            },
            'codellama': {
                speed: 'medium',
                quality: 'excellent',
                contextWindow: 4096,
                bestFor: ['technical queries', 'API help', 'troubleshooting']
            }
        };

        return capabilities[modelName] || capabilities['llama2'];
    }
}

module.exports = ModelSelector;