-- =============================================
-- JALANKAN SQL INI DI SUPABASE SQL EDITOR
-- Dashboard > SQL Editor > New query > Paste > Run
-- =============================================

-- Buat tabel products
CREATE TABLE IF NOT EXISTS products (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price       NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  category    TEXT NOT NULL DEFAULT 'Lainnya'
              CHECK (category IN ('Elektronik','Fashion','Makanan','Kesehatan','Rumah Tangga','Olahraga','Lainnya')),
  image_url   TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER set_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Index untuk performa pencarian
CREATE INDEX IF NOT EXISTS products_category_idx ON products(category);
CREATE INDEX IF NOT EXISTS products_is_active_idx ON products(is_active);
CREATE INDEX IF NOT EXISTS products_name_idx ON products USING gin(to_tsvector('indonesian', name));

-- Row Level Security (RLS) - izinkan semua operasi dari anon key
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read active products"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Allow all operations for authenticated"
  ON products FOR ALL
  USING (true)
  WITH CHECK (true);

-- Seed data contoh
INSERT INTO products (name, description, price, stock, category, image_url, is_active) VALUES
  ('iPhone 15 Pro Max', 'Smartphone flagship Apple dengan chip A17 Pro, layar Super Retina XDR 6.7 inci', 21999000, 15, 'Elektronik', 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400', true),
  ('Samsung Galaxy S24 Ultra', 'Smartphone premium Samsung dengan S Pen dan kamera 200MP', 19999000, 8, 'Elektronik', 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400', true),
  ('Nike Air Max 270', 'Sepatu lari pria dengan teknologi Air Max terbaru, nyaman untuk harian', 1499000, 25, 'Fashion', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', true),
  ('Kemeja Batik Pria Slim Fit', 'Kemeja batik modern motif kawung untuk acara formal dan kasual', 299000, 50, 'Fashion', 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=400', true),
  ('Kopi Arabika Gayo 500g', 'Kopi premium dari dataran tinggi Gayo, Aceh. Aroma floral dengan rasa fruity', 125000, 100, 'Makanan', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400', true),
  ('Minyak Zaitun Extra Virgin 500ml', 'Minyak zaitun murni untuk masak dan kesehatan, cold pressed', 89000, 60, 'Makanan', 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400', true),
  ('Vitamin C 1000mg (100 tablet)', 'Suplemen vitamin C dosis tinggi untuk menjaga imunitas tubuh', 75000, 200, 'Kesehatan', 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400', true),
  ('Meja Makan Minimalis 4 Kursi', 'Set meja makan kayu jati minimalis modern, anti gores dan tahan lama', 3500000, 5, 'Rumah Tangga', 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400', true),
  ('Raket Badminton Yonex Astrox', 'Raket badminton profesional ringan dan kuat untuk pemain kompetitif', 1850000, 3, 'Olahraga', 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=400', true),
  ('Masker N95 (isi 20 pcs)', 'Masker kesehatan N95 standar medis, filter partikel 95%', 85000, 0, 'Kesehatan', 'https://images.unsplash.com/photo-1586813682056-b6f78d9e1c71?w=400', false);

-- Verifikasi
SELECT COUNT(*) as total_products FROM products;
