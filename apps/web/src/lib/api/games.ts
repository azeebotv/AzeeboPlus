// Games domain methods

import type { ApiResponse, RequestClient } from './base';

export interface Game {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  category: string;
  difficulty: string;
  playCount: number;
  questionCount: number;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GameCategory {
  id: string;
  name: string;
  description: string;
  questionCount: number;
  icon: string;
}

export function createGamesMethods(client: RequestClient) {
  return {
    getGames: async (
      page = 1,
      limit = 20,
      category?: string,
      difficulty?: string
    ): Promise<
      ApiResponse<{ items: Game[]; total: number; page: number; limit: number; totalPages: number }>
    > => {
      const params = new URLSearchParams();
      if (page) params.set('page', String(page));
      if (limit) params.set('limit', String(limit));
      if (category) params.set('category', category);
      if (difficulty) params.set('difficulty', difficulty);
      return client.request(`/api/v1/games?${params.toString()}`);
    },

    getCategories: async (): Promise<ApiResponse<GameCategory[]>> => {
      return client.request<GameCategory[]>('/api/v1/games/categories');
    },

    getGameBySlug: async (slug: string): Promise<ApiResponse<Game>> => {
      return client.request<Game>(`/api/v1/games/${slug}`);
    },
  };
}
