// ============================================
// 口语练习网站 - 核心数据类型定义
// ============================================

// 场景类型
export interface Scenario {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string; // Lucide 图标名称
  color: string; // 主题色 HEX
  sortOrder: number;
  isPremium: boolean;
  isActive: boolean;
}

// 课程类型
export interface Course {
  id: string;
  scenarioId: string;
  slug: string;
  name: string;
  description: string;
  coverImage?: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  estimatedMinutes: number;
  lessonCount: number;
  isPremium: boolean;
  isPublished: boolean;
}

// 课时类型
export interface Lesson {
  id: string;
  courseId: string;
  slug: string;
  title: string;
  description: string;
  type: 'fill_blank' | 'choice' | 'dictation';
  orderIndex: number;
  totalExp: number; // 完成奖励经验值
  livesRequired: number; // 开始所需生命值
  isPublished: boolean;
}

// 题目类型
export interface Question {
  id: string;
  lessonId: string;
  type: 'fill_blank' | 'choice' | 'dictation';
  content: QuestionContent;
  explanation?: string;
  audioUrl?: string;
  orderIndex: number;
}

// 题目内容 - 选词填空
export interface FillBlankContent {
  sentence: string; // 完整的句子，空白处用 ___ 表示
  blankPosition: 'before_a' | 'before_an' | 'after_verb' | 'end';
  options: string[]; // 选项列表
  correctIndex: number; // 正确答案索引
}

// 题目内容 - 选择题
export interface ChoiceContent {
  question: string; // 问题
  options: string[];
  correctIndex: number;
}

// 题目内容 - 听写
export interface DictationContent {
  sentence: string;
  blankPosition: 'before_a' | 'before_an' | 'after_verb' | 'end';
  answer: string; // 正确答案
  audioUrl?: string;
}

export type QuestionContent = FillBlankContent | ChoiceContent | DictationContent;

// 用户类型
export interface User {
  id: string;
  email: string;
  nickname: string;
  avatarUrl?: string;
  vipStatus: 'free' | 'monthly' | 'yearly';
  vipExpiresAt?: Date;
  totalExp: number; // 总经验值
  currentStreak: number; // 连续学习天数
  lastActiveAt?: Date;
  createdAt: Date;
}

// 用户学习进度
export interface UserProgress {
  id: string;
  userId: string;
  lessonId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  currentQuestionIndex: number;
  score: number;
  livesRemaining: number; // 剩余生命值
  startedAt?: Date;
  completedAt?: Date;
  timeSpentSeconds: number;
}

// 学习结果
export interface LearningResult {
  lessonId: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  timeSpentSeconds: number;
  expEarned: number;
  isPassed: boolean;
}

// AI 纠错结果
export interface CorrectionResult {
  isCorrect: boolean;
  errorType?: 'grammar' | 'spelling' | 'word_choice' | 'None';
  userError?: string;
  corrected?: string;
  explanation?: string;
  example?: string;
}

// 题目答案校验结果
export interface AnswerResult {
  isCorrect: boolean;
  correctAnswer: string;
  explanation?: string;
  correction?: CorrectionResult;
}
