import { create } from 'zustand';
import { Message, HistoryItem } from '../types';

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  history: HistoryItem[];
  isSidebarOpen: boolean;
  
  addMessage: (message: Message) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  setLoading: (loading: boolean) => void;
  setHistory: (history: HistoryItem[]) => void;
  toggleSidebar: () => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isLoading: false,
  history: [],
  isSidebarOpen: true,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === id ? { ...msg, ...updates } : msg
      ),
    })),

  setLoading: (loading) => set({ isLoading: loading }),

  setHistory: (history) => set({ history }),

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

  clearMessages: () => set({ messages: [] }),
}));
