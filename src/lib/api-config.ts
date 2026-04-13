'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ApiConfig {
  minimax: {
    apiKey: string;
    model: string;
    enabled: boolean;
  };
  nvidia: {
    apiKey: string;
    model: string;
    enabled: boolean;
  };
  openai: {
    apiKey: string;
    model: string;
    enabled: boolean;
  };
  deepseek: {
    apiKey: string;
    model: string;
    enabled: boolean;
  };
}

interface ConfigState {
  config: ApiConfig;
  isLocked: boolean;
  hasPassword: boolean;

  // 动作
  setConfig: (config: Partial<ApiConfig>) => void;
  setPassword: (password: string) => void;
  verifyPassword: (password: string) => boolean;
  clearPassword: () => void;
  lock: () => void;
  unlock: () => void;
}

const DEFAULT_CONFIG: ApiConfig = {
  minimax: {
    apiKey: '',
    model: 'MiniMax-M2.7-highspeed',
    enabled: false,
  },
  nvidia: {
    apiKey: '',
    model: 'nvidia/llama3.1-nemotron-70b-instruct',
    enabled: false,
  },
  openai: {
    apiKey: '',
    model: 'gpt-4o-mini',
    enabled: false,
  },
  deepseek: {
    apiKey: '',
    model: 'deepseek-chat',
    enabled: false,
  },
};

export const useConfigStore = create<ConfigState>()(
  persist(
    (set, get) => ({
      config: DEFAULT_CONFIG,
      isLocked: true,
      hasPassword: false,

      setConfig: (newConfig) => {
        set((state) => ({
          config: {
            ...state.config,
            ...newConfig,
            minimax: { ...state.config.minimax, ...newConfig.minimax },
            nvidia: { ...state.config.nvidia, ...newConfig.nvidia },
            openai: { ...state.config.openai, ...newConfig.openai },
            deepseek: { ...state.config.deepseek, ...newConfig.deepseek },
          },
        }));
      },

      setPassword: (password: string) => {
        // 简单哈希存储
        const hash = btoa(password + ':speakflow-salt');
        localStorage.setItem('speakflow-password-hash', hash);
        set({ hasPassword: true, isLocked: false });
      },

      verifyPassword: (password: string) => {
        const storedHash = localStorage.getItem('speakflow-password-hash');
        if (!storedHash) return false;
        const hash = btoa(password + ':speakflow-salt');
        const isValid = hash === storedHash;
        if (isValid) {
          set({ isLocked: false });
        }
        return isValid;
      },

      clearPassword: () => {
        localStorage.removeItem('speakflow-password-hash');
        set({ hasPassword: false, isLocked: true });
      },

      lock: () => set({ isLocked: true }),
      unlock: () => set({ isLocked: false }),
    }),
    {
      name: 'api-config-storage',
    }
  )
);

// 获取当前启用的 API 配置（按优先级返回第一个有 apiKey 的）
export function getActiveApiConfig() {
  const config = useConfigStore.getState().config;

  if (config.minimax?.apiKey) {
    return {
      provider: 'minimax',
      apiKey: config.minimax.apiKey,
      model: config.minimax.model,
      baseUrl: 'https://api.minimax.chat/v1',
    };
  }

  if (config.nvidia?.apiKey) {
    return {
      provider: 'nvidia',
      apiKey: config.nvidia.apiKey,
      model: config.nvidia.model,
      baseUrl: 'https://integrate.api.nvidia.com/v1',
    };
  }

  if (config.openai?.apiKey) {
    return {
      provider: 'openai',
      apiKey: config.openai.apiKey,
      model: config.openai.model,
      baseUrl: 'https://api.openai.com/v1',
    };
  }

  if (config.deepseek?.apiKey) {
    return {
      provider: 'deepseek',
      apiKey: config.deepseek.apiKey,
      model: config.deepseek.model,
      baseUrl: 'https://api.deepseek.com/v1',
    };
  }

  return null;
}
