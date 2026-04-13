import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(request: NextRequest) {
  try {
    const { userInput, correctAnswer, originalSentence } = await request.json();

    if (!userInput || !correctAnswer) {
      return NextResponse.json(
        { explanation: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 从 URL 查询参数获取配置
    const apiConfig = request.nextUrl.searchParams.get('config');

    // 如果没有配置，返回友好提示
    if (!apiConfig) {
      return NextResponse.json({
        is_correct: false,
        explanation: '请先在设置页面配置 API Key，才能使用 AI 纠错功能哦~',
      });
    }

    const config = JSON.parse(decodeURIComponent(apiConfig));

    // 构建友好的纠错 prompt
    const prompt = `同学选了"${userInput}"，但正确答案是"${correctAnswer}"。原句是"${originalSentence || correctAnswer}"。

你现在就是小拉，用微信聊天的方式，直接发一条消息给同学，大概60-80字。要像朋友聊天那样自然，不用"为什么"、"因为"、"所以"、"例如"这些词，也不用说"小拉点评"什么的。`;

    // 调用 AI API
    const client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseUrl,
    });

    const response = await client.chat.completions.create({
      model: config.model,
      messages: [
        { role: 'system', content: '小拉是一个活泼开朗的聊天搭档，正在和同学用微信聊天。' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.9,
      max_tokens: 200,
    });

    let content = response.choices[0]?.message?.content || '';

    if (!content) {
      return NextResponse.json({
        is_correct: false,
        explanation: '小拉好像走神了，再试一次吧~',
      });
    }

    // 过滤掉 <thinking> 标签里的推理过程
    content = content.replace(/<thinking>[\s\S]*?<\/thinking>/gi, '').trim();

    // 如果过滤后为空
    if (!content) {
      return NextResponse.json({
        is_correct: false,
        explanation: '小拉好像走神了，再试一次吧~',
      });
    }

    // 检查用户是否答对
    const isCorrect = userInput.toLowerCase().trim() === correctAnswer.toLowerCase().trim();

    return NextResponse.json({
      is_correct: isCorrect,
      explanation: content,
    });

  } catch (error: unknown) {
    console.error('Correction API error:', error);

    // 提供更友好的错误信息
    const errorMessage = error instanceof Error ? error.message : '未知错误';

    // 针对常见错误提供友好提示
    if (errorMessage.includes('401') || errorMessage.includes('authentication')) {
      return NextResponse.json({
        is_correct: false,
        explanation: 'API 密钥好像不对呢，请检查一下设置页面的 API Key 是否正确~',
      });
    }

    if (errorMessage.includes('403') || errorMessage.includes('rate_limit')) {
      return NextResponse.json({
        is_correct: false,
        explanation: '请求太频繁了，稍等一下再试试吧~',
      });
    }

    if (errorMessage.includes('404') || errorMessage.includes('not_found')) {
      return NextResponse.json({
        is_correct: false,
        explanation: 'API 地址好像配置错了，帮我检查一下设置~',
      });
    }

    return NextResponse.json({
      is_correct: false,
      explanation: `遇到了一点小问题：${errorMessage.substring(0, 50)}...`,
    });
  }
}
