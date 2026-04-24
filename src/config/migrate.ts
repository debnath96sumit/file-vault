import pool from './db';

const migrate = async (): Promise<void>=>{
    await pool.query(`
        CREATE TABLE IF NOT EXISTS notes (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            content TEXT NOT NULL,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS files (
            id SERIAL PRIMARY KEY,
            original_name VARCHAR(255) NOT NULL,
            s3_key TEXT NOT NULL UNIQUE,
            mime_type VARCHAR(100),
            size INTEGER,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
    `);

    console.log('Migration completed');
}

export default migrate;