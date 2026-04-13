import OpenAI from 'openai';
import { CorrectionResult } from '@/types';

// MiniMax API 配置
const MINIMAX_CONFIG = {
  baseUrl: process.env.MINIMAX_BASE_URL || 'https://api.minimaxi.com/v1',
  apiKey: process.env.MINIMAX_API_KEY || '',
  model: process.env.MINIMAX_MODEL || 'MiniMax-M2.5',
};

// 备用免费 API（NVIDIA）
const NVIDIA_CONFIG = {
  baseUrl: 'https://integrate.api.nvidia.com/v1',
  apiKey: process.env.NVIDIA_API_KEY || '',
  model: process.env.NVIDIA_MODEL || 'nvidia/llama3.1-nemotron-70b-instruct',
};

// 创建 OpenAI 客户端
function createClient(type: 'minimax' | 'nvidia') {
  const config = type === 'minimax' ? MINIMAX_CONFIG : NVIDIA_CONFIG;
  return new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseUrl,
    defaultHeaders: type === 'nvidia' ? {
      'Authorization': `Bearer ${config.apiKey}`
    } : undefined,
  });
}

// 语法纠错 Prompt
const CORRECTION_PROMPT = `You are a professional English teacher. Please check the user's input and identify any grammar errors.

Original User Input: "{userInput}"
Expected Answer: "{correctAnswer}"
Original Sentence: "{originalSentence}"

Please respond with ONLY a JSON object in this exact format:
{
  "is_correct": true or false,
  "error_type": "grammar" or "spelling" or "word_choice" or "none",
  "user_error": "description of the error if any",
  "corrected": "the corrected form if needed",
  "explanation": "brief explanation in Chinese",
  "example": "an example sentence in English"
}`;

/**
 * 使用 AI 进行语法纠错
 */
export async function correctGrammar(
  userInput: string,
  correctAnswer: string,
  originalSentence: string
): Promise<CorrectionResult> {
  // 如果没有配置 API Key，返回基础结果
  if (!MINIMAX_CONFIG.apiKey && !NVIDIA_CONFIG.apiKey) {
    return {
      isCorrect: userInput.toLowerCase().trim() === correctAnswer.toLowerCase().trim(),
      errorType: 'None',
      explanation: 'API key 未配置，无法进行 AI 纠错',
    };
  }

  const prompt = CORRECTION_PROMPT
    .replace('{userInput}', userInput)
    .replace('{correctAnswer}', correctAnswer)
    .replace('{originalSentence}', originalSentence);

  try {
    // 优先使用 MiniMax
    if (MINIMAX_CONFIG.apiKey) {
      const client = createClient('minimax');
      const response = await client.chat.completions.create({
        model: MINIMAX_CONFIG.model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        return JSON.parse(content);
      }
    }

    // 备用 NVIDIA API
    if (NVIDIA_CONFIG.apiKey) {
      const client = createClient('nvidia');
      const response = await client.chat.completions.create({
        model: NVIDIA_CONFIG.model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content;
      if (content) {
        return JSON.parse(content);
      }
    }
  } catch (error) {
    console.error('AI correction error:', error);
  }

  // 降级：简单比较
  return {
    isCorrect: userInput.toLowerCase().trim() === correctAnswer.toLowerCase().trim(),
    errorType: 'None',
    explanation: 'AI 服务暂时不可用，已使用基础校验',
  };
}

/**
 * 检查 API 配置状态
 */
export function getCorrectionServiceStatus() {
  return {
    minimax: {
      configured: !!MINIMAX_CONFIG.apiKey,
      baseUrl: MINIMAX_CONFIG.baseUrl,
      model: MINIMAX_CONFIG.model,
    },
    nvidia: {
      configured: !!NVIDIA_CONFIG.apiKey,
      baseUrl: NVIDIA_CONFIG.baseUrl,
      model: NVIDIA_CONFIG.model,
    },
  };
}
