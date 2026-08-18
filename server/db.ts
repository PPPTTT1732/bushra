import pg from 'pg';
const { Pool } = pg;

let pool: pg.Pool | null = null;
let isConnected = false;

export function isDbConfigured(): boolean {
  return !!(process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL);
}

export function getPool(): pg.Pool | null {
  if (!pool && isDbConfigured()) {
    const connectionString =
      process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;

    try {
      pool = new Pool({
        connectionString,
        ssl: {
          rejectUnauthorized: false, // Required for Neon PostgreSQL
        },
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 7000,
      });

      pool.on('error', (err) => {
        console.error('Erreur inattendue du pool PostgreSQL:', err);
      });
    } catch (err) {
      console.error('Échec de la création du pool PostgreSQL:', err);
    }
  }
  return pool;
}

/**
 * Dynamically reconnect to a new or updated database connection string
 */
export async function reconnectDb(newConnectionString?: string): Promise<{ success: boolean; message: string; latencyMs?: number; databaseName?: string }> {
  if (newConnectionString && newConnectionString.trim()) {
    process.env.DATABASE_URL = newConnectionString.trim();
  }

  if (!isDbConfigured()) {
    return { success: false, message: 'Aucune chaîne DATABASE_URL fournie ou configurée.' };
  }

  // Close existing pool if any
  if (pool) {
    try {
      await pool.end();
    } catch (e) {
      console.warn('Fermeture ancien pool:', e);
    }
    pool = null;
  }

  const connStr = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.NEON_DATABASE_URL;
  try {
    pool = new Pool({
      connectionString: connStr,
      ssl: {
        rejectUnauthorized: false,
      },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 7000,
    });

    const start = Date.now();
    const initSuccess = await initDb();
    const latency = Date.now() - start;

    if (initSuccess) {
      let dbName = 'neondb';
      try {
        const client = await pool.connect();
        const r = await client.query('SELECT current_database() as dbname');
        dbName = r.rows[0]?.dbname || 'neondb';
        client.release();
      } catch (_) {}

      return {
        success: true,
        message: `Connexion PostgreSQL Neon établie instantanément (${latency} ms)`,
        latencyMs: latency,
        databaseName: dbName,
      };
    } else {
      return {
        success: false,
        message: 'Impossible de connecter ou d\'initialiser les tables dans la base PostgreSQL Neon.',
      };
    }
  } catch (err: any) {
    console.error('Erreur reconnectDb:', err);
    return {
      success: false,
      message: err.message || 'Échec de connexion à la base de données.',
    };
  }
}

/**
 * Initialize PostgreSQL Neon database tables and migrate schemas
 */
export async function initDb(): Promise<boolean> {
  const p = getPool();
  if (!p) {
    console.log('ℹ️ Base de données PostgreSQL Neon non configurée (DATABASE_URL manquant). Mode mémoire actif.');
    return false;
  }

  try {
    const client = await p.connect();
    try {
      console.log('🔗 Connexion à PostgreSQL Neon établie avec succès.');

      // Create Categories Table
      await client.query(`
        CREATE TABLE IF NOT EXISTS categories (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          slug VARCHAR(255) UNIQUE NOT NULL,
          description TEXT,
          image TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Products Table
      await client.query(`
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
          category_name VARCHAR(255),
          price NUMERIC NOT NULL,
          base_price NUMERIC,
          compare_price NUMERIC,
          stock INTEGER DEFAULT 0,
          rating NUMERIC DEFAULT 5.0,
          reviews_count INTEGER DEFAULT 0,
          notes TEXT,
          tagline TEXT,
          description TEXT,
          is_featured BOOLEAN DEFAULT FALSE,
          images JSONB DEFAULT '[]'::jsonb,
          variants JSONB DEFAULT '[]'::jsonb,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Orders Table
      await client.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id SERIAL PRIMARY KEY,
          order_number VARCHAR(50) UNIQUE NOT NULL,
          customer_name VARCHAR(255) NOT NULL,
          customer_first_name VARCHAR(100),
          customer_last_name VARCHAR(100),
          customer_phone VARCHAR(50) NOT NULL,
          customer_email VARCHAR(255),
          shipping_address TEXT NOT NULL,
          customer_city VARCHAR(100) DEFAULT 'Dakar',
          customer_note TEXT,
          payment_method VARCHAR(50) DEFAULT 'cash_on_delivery',
          total_amount NUMERIC NOT NULL,
          status VARCHAR(50) DEFAULT 'pending',
          admin_note TEXT,
          items JSONB DEFAULT '[]'::jsonb,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Reviews Table
      await client.query(`
        CREATE TABLE IF NOT EXISTS reviews (
          id SERIAL PRIMARY KEY,
          product_id INTEGER,
          product_name VARCHAR(255),
          author_name VARCHAR(255) NOT NULL,
          rating INTEGER DEFAULT 5,
          comment TEXT,
          status VARCHAR(50) DEFAULT 'approved',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Users Table
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          phone VARCHAR(50) UNIQUE NOT NULL,
          digits_only VARCHAR(50) UNIQUE NOT NULL,
          pin VARCHAR(10) NOT NULL,
          role VARCHAR(50) DEFAULT 'client',
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Create Settings Table
      await client.query(`
        CREATE TABLE IF NOT EXISTS settings (
          key VARCHAR(100) PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);

      isConnected = true;
      console.log('✅ Schémas de base de données PostgreSQL Neon initialisés.');
      return true;
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('⚠️ Impossible d\'initialiser PostgreSQL Neon:', err);
    isConnected = false;
    return false;
  }
}

export { isConnected };
