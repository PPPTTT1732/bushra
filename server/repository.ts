import { getPool } from './db.ts';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  product_count?: number;
}

export interface ProductImage {
  url: string;
  is_primary?: boolean;
}

export interface ProductVariant {
  id: number;
  name: string;
  price_delta: number;
}

export interface Product {
  id: number;
  name: string;
  category_id: number;
  category_name?: string;
  price: number;
  base_price?: number;
  compare_price?: number | null;
  stock: number;
  rating: number;
  reviews_count: number;
  notes?: string;
  tagline?: string;
  description: string;
  is_featured?: boolean;
  images: ProductImage[];
  variants?: ProductVariant[];
  created_at?: string;
}

export async function seedInitialDataIfEmpty(initialCategories: Category[], initialProducts: Product[], initialSettings: Record<string, unknown>) {
  const pool = getPool();
  if (!pool) return;

  try {
    const client = await pool.connect();
    try {
      // Check categories
      const catCountRes = await client.query('SELECT COUNT(*) FROM categories');
      if (parseInt(catCountRes.rows[0].count, 10) === 0) {
        for (const cat of initialCategories) {
          await client.query(
            'INSERT INTO categories (name, slug, description, image) VALUES ($1, $2, $3, $4)',
            [cat.name, cat.slug, cat.description, cat.image]
          );
        }
        console.log('✅ Catégories initiales synchronisées dans PostgreSQL Neon.');
      }

      // Check products
      const prodCountRes = await client.query('SELECT COUNT(*) FROM products');
      if (parseInt(prodCountRes.rows[0].count, 10) === 0) {
        for (const prod of initialProducts) {
          await client.query(
            `INSERT INTO products (
              name, category_id, category_name, price, base_price, compare_price, stock, rating, reviews_count, notes, tagline, description, is_featured, images, variants
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
            [
              prod.name,
              prod.category_id,
              prod.category_name,
              prod.price,
              prod.base_price || prod.price,
              prod.compare_price || null,
              prod.stock || 10,
              prod.rating || 5.0,
              prod.reviews_count || 0,
              prod.notes || '',
              prod.tagline || '',
              prod.description || '',
              !!prod.is_featured,
              JSON.stringify(prod.images || []),
              JSON.stringify(prod.variants || []),
            ]
          );
        }
        console.log('✅ Produits initiaux synchronisés dans PostgreSQL Neon.');
      }

      // Check settings
      const settingsRes = await client.query("SELECT value FROM settings WHERE key = 'shop_info'");
      if (settingsRes.rows.length === 0) {
        await client.query(
          "INSERT INTO settings (key, value) VALUES ('shop_info', $1)",
          [JSON.stringify(initialSettings)]
        );
      }
    } finally {
      client.release();
    }
  } catch (err) {
    console.error('Erreur lors du seeding PostgreSQL Neon:', err);
  }
}

// ── Products DB Ops ──────────────────────────────────────────
export async function getAllProducts(): Promise<Product[] | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    const res = await pool.query(`
      SELECT 
        p.id, p.name, p.category_id, 
        COALESCE(c.name, p.category_name) as category_name,
        p.price::numeric as price, 
        p.base_price::numeric as base_price,
        p.compare_price::numeric as compare_price,
        p.stock, p.rating::numeric as rating, p.reviews_count,
        p.notes, p.tagline, p.description, p.is_featured,
        p.images, p.variants, p.created_at
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `);
    return res.rows.map(r => ({
      ...r,
      price: Number(r.price),
      base_price: Number(r.base_price || r.price),
      compare_price: r.compare_price ? Number(r.compare_price) : null,
      stock: Number(r.stock || 0),
      rating: Number(r.rating || 5.0),
      reviews_count: Number(r.reviews_count || 0),
      images: typeof r.images === 'string' ? JSON.parse(r.images) : (r.images || []),
      variants: typeof r.variants === 'string' ? JSON.parse(r.variants) : (r.variants || []),
    }));
  } catch (err) {
    console.error('Erreur getAllProducts DB:', err);
    return null;
  }
}

export async function createProductInDb(productData: Partial<Product>): Promise<Product | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    const res = await pool.query(
      `INSERT INTO products (
        name, category_id, category_name, price, base_price, compare_price, 
        stock, rating, reviews_count, notes, tagline, description, is_featured, images, variants
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *`,
      [
        productData.name,
        productData.category_id || 1,
        productData.category_name || '',
        productData.price || 0,
        productData.base_price || productData.price || 0,
        productData.compare_price || null,
        productData.stock ?? 10,
        productData.rating || 5.0,
        productData.reviews_count || 0,
        productData.notes || '',
        productData.tagline || '',
        productData.description || '',
        !!productData.is_featured,
        JSON.stringify(productData.images || []),
        JSON.stringify(productData.variants || []),
      ]
    );
    const r = res.rows[0];
    return {
      ...r,
      price: Number(r.price),
      base_price: Number(r.base_price || r.price),
      compare_price: r.compare_price ? Number(r.compare_price) : null,
      stock: Number(r.stock || 0),
      images: typeof r.images === 'string' ? JSON.parse(r.images) : (r.images || []),
      variants: typeof r.variants === 'string' ? JSON.parse(r.variants) : (r.variants || []),
    };
  } catch (err) {
    console.error('Erreur createProductInDb:', err);
    return null;
  }
}

export async function updateProductInDb(id: number, productData: Partial<Product>): Promise<Product | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    const res = await pool.query(
      `UPDATE products SET
        name = COALESCE($1, name),
        category_id = COALESCE($2, category_id),
        category_name = COALESCE($3, category_name),
        price = COALESCE($4, price),
        base_price = COALESCE($5, base_price),
        compare_price = $6,
        stock = COALESCE($7, stock),
        notes = COALESCE($8, notes),
        tagline = COALESCE($9, tagline),
        description = COALESCE($10, description),
        is_featured = COALESCE($11, is_featured),
        images = COALESCE($12, images),
        variants = COALESCE($13, variants),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $14
      RETURNING *`,
      [
        productData.name,
        productData.category_id,
        productData.category_name,
        productData.price,
        productData.base_price || productData.price,
        productData.compare_price,
        productData.stock,
        productData.notes,
        productData.tagline,
        productData.description,
        productData.is_featured,
        productData.images ? JSON.stringify(productData.images) : null,
        productData.variants ? JSON.stringify(productData.variants) : null,
        id,
      ]
    );
    if (res.rows.length === 0) return null;
    const r = res.rows[0];
    return {
      ...r,
      price: Number(r.price),
      base_price: Number(r.base_price || r.price),
      compare_price: r.compare_price ? Number(r.compare_price) : null,
      stock: Number(r.stock || 0),
      images: typeof r.images === 'string' ? JSON.parse(r.images) : (r.images || []),
      variants: typeof r.variants === 'string' ? JSON.parse(r.variants) : (r.variants || []),
    };
  } catch (err) {
    console.error('Erreur updateProductInDb:', err);
    return null;
  }
}

export async function deleteProductInDb(id: number): Promise<boolean> {
  const pool = getPool();
  if (!pool) return false;
  try {
    const res = await pool.query('DELETE FROM products WHERE id = $1', [id]);
    return (res.rowCount || 0) > 0;
  } catch (err) {
    console.error('Erreur deleteProductInDb:', err);
    return false;
  }
}

// ── Categories DB Ops ────────────────────────────────────────
export async function getAllCategories(): Promise<Category[] | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    const res = await pool.query('SELECT * FROM categories ORDER BY id ASC');
    return res.rows;
  } catch (err) {
    console.error('Erreur getAllCategories DB:', err);
    return null;
  }
}

// ── Settings & Maintenance DB Ops ─────────────────────────────
export async function getSettingFromDb<T = any>(key: string): Promise<T | null> {
  const pool = getPool();
  if (!pool) return null;
  try {
    const res = await pool.query('SELECT value FROM settings WHERE key = $1', [key]);
    if (res.rows.length === 0) return null;
    const val = res.rows[0].value;
    return typeof val === 'string' ? JSON.parse(val) : val;
  } catch (err) {
    console.error(`Erreur lecture setting (${key}):`, err);
    return null;
  }
}

export async function saveSettingToDb(key: string, value: any): Promise<boolean> {
  const pool = getPool();
  if (!pool) return false;
  try {
    await pool.query(
      `INSERT INTO settings (key, value, updated_at) 
       VALUES ($1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (key) 
       DO UPDATE SET value = $2, updated_at = CURRENT_TIMESTAMP`,
      [key, JSON.stringify(value)]
    );
    return true;
  } catch (err) {
    console.error(`Erreur sauvegarde setting (${key}):`, err);
    return false;
  }
}

export async function getDbHealthStats(): Promise<{
  connected: boolean;
  totalProducts: number;
  totalCategories: number;
  totalOrders: number;
  totalUsers: number;
  databaseName?: string;
  latencyMs?: number;
}> {
  const pool = getPool();
  if (!pool) {
    return {
      connected: false,
      totalProducts: 0,
      totalCategories: 0,
      totalOrders: 0,
      totalUsers: 0,
    };
  }

  const start = Date.now();
  try {
    const client = await pool.connect();
    try {
      const dbNameRes = await client.query('SELECT current_database()');
      const prodRes = await client.query('SELECT COUNT(*) FROM products');
      const catRes = await client.query('SELECT COUNT(*) FROM categories');
      const orderRes = await client.query('SELECT COUNT(*) FROM orders');
      const userRes = await client.query('SELECT COUNT(*) FROM users');
      const latency = Date.now() - start;

      return {
        connected: true,
        databaseName: dbNameRes.rows[0]?.current_database || 'neondb',
        latencyMs: latency,
        totalProducts: parseInt(prodRes.rows[0]?.count || '0', 10),
        totalCategories: parseInt(catRes.rows[0]?.count || '0', 10),
        totalOrders: parseInt(orderRes.rows[0]?.count || '0', 10),
        totalUsers: parseInt(userRes.rows[0]?.count || '0', 10),
      };
    } finally {
      client.release();
    }
  } catch (err) {
    return {
      connected: false,
      totalProducts: 0,
      totalCategories: 0,
      totalOrders: 0,
      totalUsers: 0,
    };
  }
}
