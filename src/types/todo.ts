export interface Todo {
  id: string;
  name: string;
  description?: string;
  completed: boolean;
  createdAt: number;
}

export type FilterType = 'all' | 'active' | 'completed';