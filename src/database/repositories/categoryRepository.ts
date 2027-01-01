
import { getDatabase } from '@/src/database';

export type CategoryType = 'income' | 'expense';

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CategoryRow {
  id: number;
  name: string;
  type: CategoryType;
  active: number;
  created_at: string;
  updated_at: string;
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    active: row.active === 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateCategoryName(name: string): string {
  const normalizedName = name.trim();

  if (!normalizedName) {
    throw new Error('O nome da categoria é obrigatório.');
  }

  return normalizedName;
}

function validateCategoryId(id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error('Identificador de categoria inválido.');
  }
}

export const categoryRepository = {
  async create(name: string, type: CategoryType): Promise<Category> {
    const normalizedName = validateCategoryName(name);

    if (type !== 'income' && type !== 'expense') {
      throw new Error('Tipo de categoria inválido.');
    }

    const database = await getDatabase();

    const result = await database.runAsync(
      `INSERT INTO categories (name, type)
       VALUES (?, ?);`,
      normalizedName,
      type,
    );

    const category = await database.getFirstAsync<CategoryRow>(
      `SELECT * FROM categories WHERE id = ?;`,
      result.lastInsertRowId,
    );

    if (!category) {
      throw new Error('Não foi possível recuperar a categoria cadastrada.');
    }

    return mapCategory(category);
  },

  async findAll(type?: CategoryType): Promise<Category[]> {
    const database = await getDatabase();

    const rows = type
      ? await database.getAllAsync<CategoryRow>(
          `SELECT * FROM categories
           WHERE active = 1 AND type = ?
           ORDER BY name COLLATE NOCASE;`,
          type,
        )
      : await database.getAllAsync<CategoryRow>(
          `SELECT * FROM categories
           WHERE active = 1
           ORDER BY name COLLATE NOCASE;`,
        );

    return rows.map(mapCategory);
  },


  async findAllIncludingInactive(type?: CategoryType): Promise<Category[]> {
    const database = await getDatabase();

    const rows = type
      ? await database.getAllAsync<CategoryRow>(
          `SELECT * FROM categories
          WHERE type = ?
          ORDER BY active DESC, name COLLATE NOCASE;`,
          type,
        )
      : await database.getAllAsync<CategoryRow>(
          `SELECT * FROM categories
          ORDER BY active DESC, name COLLATE NOCASE;`,
        );

    return rows.map(mapCategory);
  },


  async findById(id: number): Promise<Category | null> {
    validateCategoryId(id);

    const database = await getDatabase();

    const row = await database.getFirstAsync<CategoryRow>(
      `SELECT * FROM categories WHERE id = ?;`,
      id,
    );

    return row ? mapCategory(row) : null;
  },

  async update(id: number, name: string): Promise<Category> {
    validateCategoryId(id);

    const normalizedName = validateCategoryName(name);
    const database = await getDatabase();

    const result = await database.runAsync(
      `UPDATE categories
       SET name = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?;`,
      normalizedName,
      id,
    );

    if (result.changes === 0) {
      throw new Error('Categoria não encontrada.');
    }

    const category = await this.findById(id);

    if (!category) {
      throw new Error('Não foi possível recuperar a categoria atualizada.');
    }

    return category;
  },

  async setActive(id: number, active: boolean): Promise<void> {
    validateCategoryId(id);

    const database = await getDatabase();

    const result = await database.runAsync(
      `UPDATE categories
       SET active = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?;`,
      active ? 1 : 0,
      id,
    );

    if (result.changes === 0) {
      throw new Error('Categoria não encontrada.');
    }
  },
};
