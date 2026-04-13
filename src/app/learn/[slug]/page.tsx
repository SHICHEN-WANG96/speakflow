'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Volume2,
  Heart,
  Zap,
  ChevronRight,
  CheckCircle,
  XCircle,
  RotateCcw,
  Home,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import {
  courses,
  getCourseBySlug,
  getLessonsByCourse,
  getScenarioById,
} from '@/data/courses';
import { useLearningStore } from '@/stores/learning-store';
import { useConfigStore, getActiveApiConfig } from '@/lib/api-config';
import { FillBlankContent } from '@/types';

export default function LearnPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [showResult, setShowResult] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [aiCorrection, setAiCorrection] = useState<{ explanation?: string } | null>(null);
  const [isLoadingCorrection, setIsLoadingCorrection] = useState(false);

  const course = getCourseBySlug(slug);
  const courseLessons = course ? getLessonsByCourse(course.id) : [];
  const currentLesson = useLearningStore((s) => s.currentLesson);
  const currentQuestions = useLearningStore((s) => s.currentQuestions);
  const currentQuestionIndex = useLearningStore((s) => s.currentQuestionIndex);
  const score = useLearningStore((s) => s.score);
  const correctCount = useLearningStore((s) => s.correctCount);
  const wrongCount = useLearningStore((s) => s.wrongCount);
  const lives = useLearningStore((s) => s.lives);
  const maxLives = useLearningStore((s) => s.maxLives);
  const startLesson = useLearningStore((s) => s.startLesson);
  const selectAnswer = useLearningStore((s) => s.selectAnswer);
  const nextQuestion = useLearningStore((s) => s.nextQuestion);
  const isLessonComplete = useLearningStore((s) => s.isLessonComplete);
  const getLessonResult = useLearningStore((s) => s.getLessonResult);
  const addExp = useLearningStore((s) => s.addExp);
  const resetLesson = useLearningStore((s) => s.resetLesson);
  const totalExp = useLearningStore((s) => s.totalExp);

  const config = useConfigStore((s) => s.config);

  // 如果没有当前课程，开始第一节课
  useEffect(() => {
    if (!currentLesson && courseLessons.length > 0) {
      startLesson(courseLessons[0]);
    }
  }, [currentLesson, courseLessons, startLesson]);

  // 检查是否完成
  useEffect(() => {
    // 确保有题目且确实完成了
    if (currentQuestions.length === 0) return;
    if (currentQuestionIndex >= currentQuestions.length) {
      const result = getLessonResult();
      if (result.expEarned > 0) {
        addExp(result.expEarned);
      }
      setShowResult(true);
    }
  }, [currentQuestionIndex, currentQuestions.length, getLessonResult, addExp]);

  // 语音朗读
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  // 调用 AI 纠错
  const callAiCorrection = async (userAnswer: string, correctAnswer: string, originalSentence: string) => {
    setIsLoadingCorrection(true);

    try {
      const activeConfig = getActiveApiConfig();

      if (!activeConfig) {
        setAiCorrection({
          explanation: '请先在设置页面配置 API Key',
        });
        return;
      }

      const response = await fetch('/api/client-correct?' + new URLSearchParams({
        config: encodeURIComponent(JSON.stringify(activeConfig)),
      }), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userInput: userAnswer,
          correctAnswer: correctAnswer,
          originalSentence: originalSentence,
        }),
      });

      const result = await response.json();
      setAiCorrection(result);
    } catch (error) {
      console.error('AI correction failed:', error);
      setAiCorrection({
        explanation: 'AI 纠错服务暂时不可用',
      });
    } finally {
      setIsLoadingCorrection(false);
    }
  };

  // 选择答案
  const handleSelectAnswer = (index: number) => {
    if (selectedIndex !== null) return;

    setSelectedIndex(index);
    setAiCorrection(null);

    const currentQuestion = currentQuestions[currentQuestionIndex];
    const questionContent = currentQuestion?.content as FillBlankContent;
    const result = selectAnswer(index);
    setIsCorrect(result.isCorrect);
    setShowExplanation(true);

    if (!result.isCorrect && questionContent) {
      const userAnswer = questionContent.options[index];
      callAiCorrection(userAnswer, result.correctAnswer, questionContent.sentence);
    }
  };

  // 下一题
  const handleNext = () => {
    setSelectedIndex(null);
    setIsCorrect(null);
    setShowExplanation(false);
    setAiCorrection(null);
    nextQuestion();
  };

  // 重新开始
  const handleRestart = () => {
    resetLesson();
    if (courseLessons.length > 0) {
      startLesson(courseLessons[0]);
    }
    setShowResult(false);
    setSelectedIndex(null);
    setIsCorrect(null);
    setShowExplanation(false);
    setAiCorrection(null);
  };

  // 完成页面
  if (showResult) {
    const result = getLessonResult();
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="max-w-lg mx-auto px-4 py-16">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
            <div className="text-6xl mb-4">{result.passed ? '🎉' : '💪'}</div>
            <h1 className="text-2xl font-semibold text-slate-900 mb-2">
              {result.passed ? '太棒了！' : '继续加油！'}
            </h1>
            <p className="text-slate-500 mb-6">
              {result.passed ? '你完成了这节课的学习' : '不要放弃，再试一次一定会更好'}
            </p>

            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="bg-emerald-50 rounded-xl p-3">
                <div className="text-2xl font-semibold text-emerald-600">{result.correctCount}</div>
                <div className="text-xs text-emerald-600/70">答对</div>
              </div>
              <div className="bg-red-50 rounded-xl p-3">
                <div className="text-2xl font-semibold text-red-500">{result.wrongCount}</div>
                <div className="text-xs text-red-500/70">答错</div>
              </div>
              <div className="bg-primary/10 rounded-xl p-3">
                <div className="text-2xl font-semibold text-primary">+{result.expEarned}</div>
                <div className="text-xs text-primary/70">经验</div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={handleRestart}>
                <RotateCcw className="w-4 h-4 mr-2" />
                再学一遍
              </Button>
              <Link href="/" className="flex-1">
                <Button className="w-full rounded-xl">
                  <Home className="w-4 h-4 mr-2" />
                  返回首页
                </Button>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // 课程不存在
  if (!course || courseLessons.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-slate-900 mb-4">课程不存在</h1>
          <Link href="/">
            <Button>返回首页</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentQuestion = currentQuestions[currentQuestionIndex] || null;
  const questionContent = currentQuestion?.content as FillBlankContent | null;
  const progress = currentQuestions.length > 0
    ? ((currentQuestionIndex) / currentQuestions.length) * 100
    : 0;

  // 渲染带空白的句子
  const renderSentence = () => {
    if (!questionContent) return null;

    const sentence = questionContent.sentence;
    const parts = sentence.split('___');

    return (
      <div className="flex flex-wrap items-center justify-center text-xl md:text-2xl text-slate-800 text-center leading-relaxed px-4">
        {parts.map((part, i) => (
          <span key={i} className="inline">
            {part.trim()}
            {i < parts.length - 1 && (
              <span className="inline-block w-20 border-b-2 border-pink-400 mx-1 align-middle" />
            )}
          </span>
        ))}
      </div>
    );
  };

  // 获取选项按钮样式
  const getOptionClass = (index: number) => {
    const baseClass = 'w-full h-12 text-base font-medium rounded-xl border-2 transition-all duration-200 border-slate-200 bg-white text-slate-700 hover:border-pink-300 hover:bg-pink-50';

    if (selectedIndex !== null) {
      if (index === questionContent?.correctIndex) {
        return baseClass + ' correct';
      } else if (index === selectedIndex && !isCorrect) {
        return baseClass + ' wrong';
      } else {
        return baseClass + ' dimmed';
      }
    }

    return baseClass;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            href={`/scenario/${getScenarioById(course.scenarioId)?.slug || ''}`}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            退出
          </Link>

          <div className="flex items-center gap-5">
            {/* 生命值 */}
            <div className="flex items-center gap-1.5">
              {Array.from({ length: maxLives }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-5 h-5 transition-colors duration-200 ${i < lives ? 'text-red-500 fill-red-500' : 'text-slate-200'}`}
                />
              ))}
            </div>
            {/* 分数 */}
            <div className="flex items-center gap-1.5 bg-primary/10 px-3 py-1.5 rounded-full">
              <Zap className="w-4 h-4 text-primary fill-primary" />
              <span className="text-sm font-semibold text-primary">{score}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-8">
        {/* 进度条 */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-slate-500 mb-2">
            <span className="font-medium">{currentLesson?.title}</span>
            <span className="tabular-nums">{currentQuestionIndex + 1} / {currentQuestions.length}</span>
          </div>
          <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-300 ease-out" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* 题目卡片 */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 mb-5">
          {/* 句子 */}
          <div className="mb-6">{renderSentence()}</div>

          {/* 朗读按钮 */}
          <div className="flex justify-center mb-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (questionContent) {
                  const correctSentence = questionContent.sentence.replace(
                    '___',
                    questionContent.options[questionContent.correctIndex]
                  );
                  speakText(correctSentence);
                }
              }}
              className="text-slate-500 border-slate-200 rounded-lg hover:bg-slate-50"
            >
              <Volume2 className="w-4 h-4 mr-2" />
              听发音
            </Button>
          </div>

          {/* 选项 */}
          <div className="grid grid-cols-2 gap-3">
            {questionContent?.options.map((option, index) => (
              <button
                key={index}
                className={getOptionClass(index)}
                onClick={() => handleSelectAnswer(index)}
                disabled={selectedIndex !== null}
              >
                {option}
              </button>
            ))}
          </div>

          {/* 基础解释 */}
          {showExplanation && questionContent && (
            <div className={`mt-5 p-4 rounded-xl ${
              isCorrect ? 'bg-emerald-50 border border-emerald-100' : 'bg-red-50 border border-red-100'
            }`}>
              <div className="flex items-start gap-2.5">
                {isCorrect ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500 mt-0.5 flex-shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
                )}
                <div>
                  <p className={`font-medium ${isCorrect ? 'text-emerald-700' : 'text-red-700'}`}>
                    {isCorrect ? '回答正确！' : '回答错误'}
                  </p>
                  {!isCorrect && (
                    <p className="text-sm text-slate-600 mt-1">
                      正确答案是：<span className="font-semibold text-emerald-600">{questionContent.options[questionContent.correctIndex]}</span>
                    </p>
                  )}
                  {currentQuestion.explanation && (
                    <p className="text-sm text-slate-500 mt-2">{currentQuestion.explanation}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* AI 纠错结果 */}
          {showExplanation && !isCorrect && (
            <div className="mt-4">
              {isLoadingCorrection ? (
                <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-4 flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                  <span className="text-slate-600">小拉正在分析...</span>
                </div>
              ) : aiCorrection?.explanation ? (
                <div className="rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-4 text-sm leading-relaxed text-slate-700">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-primary">小拉点评</span>
                  </div>
                  <div className="whitespace-pre-wrap">{aiCorrection.explanation}</div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* 下一题按钮 */}
        {selectedIndex !== null && (
          <button className="h-12 text-base font-semibold rounded-xl bg-primary text-primary-foreground transition-all duration-200 w-full flex items-center justify-center gap-2 hover:brightness-110" onClick={handleNext}>
            {currentQuestionIndex < currentQuestions.length - 1 ? (
              <>
                下一题
                <ChevronRight className="w-5 h-5" />
              </>
            ) : (
              '查看结果'
            )}
          </button>
        )}

        {/* 底部信息 */}
        <div className="mt-8 text-center text-sm text-slate-400">
          你的经验值：{totalExp}
        </div>
      </main>
    </div>
  );
}
