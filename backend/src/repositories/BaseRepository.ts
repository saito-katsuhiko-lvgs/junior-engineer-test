import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import pool from '../database/config';

export abstract class BaseRepository<T> {
  protected pool: Pool;
  protected tableName: string;

  constructor(tableName: string) {
    this.pool = pool;
    this.tableName = tableName;
  }

  async findById(id: string): Promise<T | null> {
    try {
      const query = `SELECT * FROM ${this.tableName} WHERE id = $1`;
      const result = await this.pool.query(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error(`Error finding ${this.tableName} by id:`, error);
      throw error;
    }
  }

  async findAll(): Promise<T[]> {
    try {
      const query = `SELECT * FROM ${this.tableName} ORDER BY created_at DESC`;
      const result = await this.pool.query(query);
      return result.rows;
    } catch (error) {
      console.error(`Error finding all ${this.tableName}:`, error);
      throw error;
    }
  }

  async create(data: Partial<T>): Promise<T> {
    try {
      const id = uuidv4();
      const now = new Date();
      
      const dataWithDefaults = {
        ...data,
        id,
        created_at: now,
        updated_at: now
      };

      const columns = Object.keys(dataWithDefaults);
      const values = Object.values(dataWithDefaults);
      const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');

      const query = `
        INSERT INTO ${this.tableName} (${columns.join(', ')})
        VALUES (${placeholders})
        RETURNING *
      `;

      const result = await this.pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      console.error(`Error creating ${this.tableName}:`, error);
      throw error;
    }
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    try {
      const dataWithUpdatedAt = {
        ...data,
        updated_at: new Date()
      };

      const columns = Object.keys(dataWithUpdatedAt);
      const values = Object.values(dataWithUpdatedAt);
      
      if (columns.length === 0) {
        return this.findById(id);
      }

      const setClause = columns.map((col, index) => `${col} = $${index + 1}`).join(', ');
      const query = `
        UPDATE ${this.tableName}
        SET ${setClause}
        WHERE id = $${columns.length + 1}
        RETURNING *
      `;

      const result = await this.pool.query(query, [...values, id]);
      return result.rows[0] || null;
    } catch (error) {
      console.error(`Error updating ${this.tableName}:`, error);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
      const result = await this.pool.query(query, [id]);
      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      console.error(`Error deleting ${this.tableName}:`, error);
      throw error;
    }
  }

  protected async executeQuery(query: string, params: any[] = []): Promise<any[]> {
    try {
      const result = await this.pool.query(query, params);
      return result.rows;
    } catch (error) {
      console.error(`Error executing query on ${this.tableName}:`, error);
      throw error;
    }
  }
}