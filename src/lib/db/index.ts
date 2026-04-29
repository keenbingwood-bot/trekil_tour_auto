// ============================================================
// Database Client — In-Memory Default (simplified)
// ============================================================

// Simple in-memory database for development
// Swap to Supabase/PostgreSQL when needed

export interface DBResult<T = any> {
  data: T | null;
  error: Error | null;
}

export interface IDatabase {
  insert(table: string, data: any): Promise<DBResult>;
  select(table: string, query?: Record<string, any>): Promise<DBResult<any[]>>;
  update(table: string, id: string, data: Record<string, any>): Promise<DBResult>;
  delete(table: string, id: string): Promise<{ error: Error | null }>;
}

class InMemoryDB implements IDatabase {
  private stores: Map<string, Map<string, any>> = new Map();

  private getStore(name: string): Map<string, any> {
    if (!this.stores.has(name)) {
      this.stores.set(name, new Map());
    }
    return this.stores.get(name)!;
  }

  async insert(table: string, data: any): Promise<DBResult> {
    const store = this.getStore(table);
    const id = data.id || crypto.randomUUID();
    const record = { ...data, id, created_at: data.created_at || new Date().toISOString() };
    store.set(id, record);
    return { data: record, error: null };
  }

  async select(table: string, query?: Record<string, any>): Promise<DBResult<any[]>> {
    const store = this.getStore(table);
    let results = Array.from(store.values());
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) {
          results = results.filter(r => r[key] === value);
        }
      }
    }
    return { data: results, error: null };
  }

  async update(table: string, id: string, data: Record<string, any>): Promise<DBResult> {
    const store = this.getStore(table);
    const existing = store.get(id);
    if (!existing) {
      return { data: null, error: new Error(`Record ${id} not found in ${table}`) };
    }
    const updated = { ...existing, ...data, updated_at: new Date().toISOString() };
    store.set(id, updated);
    return { data: updated, error: null };
  }

  async delete(table: string, id: string): Promise<{ error: Error | null }> {
    const store = this.getStore(table);
    store.delete(id);
    return { error: null };
  }
}

export const db: IDatabase = new InMemoryDB();
