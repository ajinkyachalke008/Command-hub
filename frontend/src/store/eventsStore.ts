import { create } from 'zustand';

interface Article {
  id: string;
  title: string;
  sentiment: number;
}

interface EventsState {
  articles: Article[];
  addArticles: (articles: Article[]) => void;
}

const useEventsStore = create<EventsState>((set) => ({
  articles: [],
  addArticles: (newArticles) => set((state) => ({ 
    articles: [...newArticles, ...state.articles].slice(0, 50) 
  })),
}));

export default useEventsStore;
