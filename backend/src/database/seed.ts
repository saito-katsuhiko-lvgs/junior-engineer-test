import pool from './config';
import bcrypt from 'bcryptjs';

const categories = [
  {
    name: 'フロントエンド',
    description: 'HTML、CSS、JavaScript、React、Vue.jsなどのフロントエンド技術に関する知識'
  },
  {
    name: 'バックエンド',
    description: 'Node.js、Python、Java、API設計、サーバーサイド開発に関する知識'
  },
  {
    name: 'アプリケーション設計',
    description: 'システム設計、アーキテクチャパターン、設計原則に関する知識'
  },
  {
    name: 'DB',
    description: 'データベース設計、SQL、NoSQL、データモデリングに関する知識'
  },
  {
    name: 'インフラ（AWS）',
    description: 'AWS サービス、クラウドインフラ、デプロイメントに関する知識'
  },
  {
    name: 'コンテナ',
    description: 'Docker、Kubernetes、コンテナ技術に関する知識'
  },
  {
    name: 'Git操作',
    description: 'Git、GitHub、バージョン管理、ブランチ戦略に関する知識'
  }
];

async function seedDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('Starting database seeding...');
    
    // Insert categories
    for (const category of categories) {
      const query = `
        INSERT INTO categories (name, description, is_active)
        VALUES ($1, $2, $3)
        ON CONFLICT (name) DO UPDATE SET
          description = EXCLUDED.description,
          is_active = EXCLUDED.is_active,
          updated_at = CURRENT_TIMESTAMP
      `;
      
      await client.query(query, [category.name, category.description, true]);
      console.log(`Inserted/Updated category: ${category.name}`);
    }
    
    // Create default users with hashed passwords
    const defaultPassword = 'password123'; // Default password for testing
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(defaultPassword, saltRounds);
    
    // Create a default admin user for testing
    const adminQuery = `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        password_hash = EXCLUDED.password_hash,
        role = EXCLUDED.role,
        updated_at = CURRENT_TIMESTAMP
    `;
    
    await client.query(adminQuery, ['管理者', 'admin@example.com', passwordHash, 'admin']);
    console.log('Inserted/Updated default admin user (password: password123)');
    
    // Create a default examinee user for testing
    const examineeQuery = `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (email) DO UPDATE SET
        name = EXCLUDED.name,
        password_hash = EXCLUDED.password_hash,
        role = EXCLUDED.role,
        updated_at = CURRENT_TIMESTAMP
    `;
    
    await client.query(examineeQuery, ['受験者テスト', 'examinee@example.com', passwordHash, 'examinee']);
    console.log('Inserted/Updated default examinee user (password: password123)');
    
    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Run seeding if this file is executed directly
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('Seeding process finished.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding process failed:', error);
      process.exit(1);
    });
}

export default seedDatabase;