import { Category } from '../entities';

export interface CategoryRepository {
  getAllCategories(): Promise<Category[]>;
  upsertCategory(category: Category): Promise<void>;
  deleteCategory(id: string): Promise<void>;
}
