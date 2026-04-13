'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Question, Lesson, AnswerResult, CorrectionResult } from '@/types';
import { getQuestionsByLesson } from '@/data/courses';
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

// 保存学习进度到 Supabase
async function saveProgressToSupabase(lessonId: string, courseId: string, score: number, correctCount: number, wrongCount: number, expEarned: number) {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // 检查是否已有记录
    const { data: existing } = await supabase
      .from('user_progress')
      .select('score')
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId)
      .single()

    if (existing) {
      // 如果新分数更高，则更新
      if (score > (existing.score || 0)) {
        await supabase
          .from('user_progress')
          .update({
            score,
            correct_count: correctCount,
            wrong_count: wrongCount,
            exp_earned: expEarned,
            completed_at: new Date().toISOString(),
          })
          .eq('user_id', user.id)
          .eq('lesson_id', lessonId)
      }
    } else {
      await supabase
        .from('user_progress')
        .insert({
          user_id: user.id,
          lesson_id: lessonId,
          course_id: courseId,
          score,
          correct_count: correctCount,
          wrong_count: wrongCount,
          exp_earned: expEarned,
        })
    }
  } catch (error) {
    console.error('Failed to save progress:', error)
  }
}

interface LearningState {
  // 用户状态
  totalExp: number;
  currentStreak: number;
  lives: number;
  maxLives: number;

  // 当前学习状态
  currentLesson: Lesson | null;
  currentQuestions: Question[];
  currentQuestionIndex: number;
  score: number;
  correctCount: number;
  wrongCount: number;
  startTime: number | null;
  answers: AnswerResult[];

  // 动作
  startLesson: (lesson: Lesson) => void;
  selectAnswer: (optionIndex: number) => AnswerResult;
  nextQuestion: () => void;
  addExp: (amount: number) => void;
  resetLesson: () => void;
  useHint: () => boolean;
  getProgress: () => number;
  isLessonComplete: () => boolean;
  getLessonResult: () => {
    score: number;
    correctCount: number;
    wrongCount: number;
    timeSpent: number;
    expEarned: number;
    passed: boolean;
  };
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set, get) => ({
      // 初始状态
      totalExp: 0,
      currentStreak: 0,
      lives: 3,
      maxLives: 3,

      currentLesson: null,
      currentQuestions: [],
      currentQuestionIndex: 0,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      startTime: null,
      answers: [],

      // 开始新课程
      startLesson: (lesson: Lesson) => {
        const questions = getQuestionsByLesson(lesson.id);
        set({
          currentLesson: lesson,
          currentQuestions: questions,
          currentQuestionIndex: 0,
          score: 0,
          correctCount: 0,
          wrongCount: 0,
          startTime: Date.now(),
          answers: [],
          lives: 3,
        });
      },

      // 选择答案
      selectAnswer: (optionIndex: number) => {
        const state = get();
        const currentQuestion = state.currentQuestions[state.currentQuestionIndex];
        const questionContent = currentQuestion.content;

        let isCorrect = false;
        let correctAnswer = '';
        let explanation = '';

        if ('correctIndex' in questionContent) {
          isCorrect = optionIndex === questionContent.correctIndex;
          correctAnswer = questionContent.options[questionContent.correctIndex];
          explanation = currentQuestion.explanation || '';
        }

        const result: AnswerResult = {
          isCorrect,
          correctAnswer,
          explanation,
        };

        if (isCorrect) {
          set((s) => ({
            score: s.score + 10,
            correctCount: s.correctCount + 1,
            answers: [...s.answers, result],
          }));
        } else {
          set((s) => ({
            lives: Math.max(0, s.lives - 1),
            wrongCount: s.wrongCount + 1,
            answers: [...s.answers, result],
          }));
        }

        return result;
      },

      // 下一题
      nextQuestion: () => {
        set((s) => ({
          currentQuestionIndex: s.currentQuestionIndex + 1,
        }));
      },

      // 增加经验值
      addExp: (amount: number) => {
        set((s) => ({
          totalExp: s.totalExp + amount,
        }));
        // 同步到 Supabase
        syncExpToSupabase();
      },

      // 重置课程
      resetLesson: () => {
        set({
          currentLesson: null,
          currentQuestions: [],
          currentQuestionIndex: 0,
          score: 0,
          correctCount: 0,
          wrongCount: 0,
          startTime: null,
          answers: [],
        });
      },

      // 使用提示（消耗生命值）
      useHint: () => {
        const state = get();
        if (state.lives <= 1) return false;
        set((s) => ({ lives: s.lives - 1 }));
        return true;
      },

      // 获取进度
      getProgress: () => {
        const state = get();
        if (state.currentQuestions.length === 0) return 0;
        return (state.currentQuestionIndex / state.currentQuestions.length) * 100;
      },

      // 课程是否完成
      isLessonComplete: () => {
        const state = get();
        return state.currentQuestionIndex >= state.currentQuestions.length;
      },

      // 获取课程结果
      getLessonResult: () => {
        const state = get();
        const timeSpent = state.startTime
          ? Math.floor((Date.now() - state.startTime) / 1000)
          : 0;
        const passed = state.wrongCount <= 1; // 最多错1题才算通过
        const expEarned = passed ? (state.currentLesson?.totalExp || 0) + state.score : 0;

        // 保存进度到 Supabase
        if (state.currentLesson && passed) {
          saveProgressToSupabase(
            state.currentLesson.id,
            state.currentLesson.courseId,
            state.score,
            state.correctCount,
            state.wrongCount,
            expEarned
          )
        }

        return {
          score: state.score,
          correctCount: state.correctCount,
          wrongCount: state.wrongCount,
          timeSpent,
          expEarned,
          passed,
        };
      },
    }),
    {
      name: 'learning-storage',
      partialize: (state) => ({
        totalExp: state.totalExp,
        currentStreak: state.currentStreak,
        lives: state.lives,
      }),
    }
  )
);

// 同步经验值到 Supabase
async function syncExpToSupabase() {
  try {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const state = useLearningStore.getState()
    await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ totalExp: state.totalExp }),
    })
  } catch (error) {
    console.error('Failed to sync exp to Supabase:', error)
  }
}
