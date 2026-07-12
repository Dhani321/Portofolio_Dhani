import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { randomUUID } from 'crypto';

dotenv.config();

async function seed() {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

  // Connect without specifying database first to create it
  const connection = await mysql.createConnection({
    host: DB_HOST || 'localhost',
    port: parseInt(DB_PORT || '3306'),
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
  });

  console.log('✅ Connected to MySQL');

  // Create database
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME || 'portfolio_v5'}\``);
  await connection.query(`USE \`${DB_NAME || 'portfolio_v5'}\``);
  console.log(`✅ Database "${DB_NAME}" ready`);

  // Create tables
  await connection.query(`
    CREATE TABLE IF NOT EXISTS projects (
      id INT AUTO_INCREMENT PRIMARY KEY,
      Title VARCHAR(255),
      Description TEXT,
      Img TEXT,
      Link TEXT,
      Github TEXT,
      Features JSON,
      TechStack JSON,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table "projects" ready');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS certificates (
      id INT AUTO_INCREMENT PRIMARY KEY,
      Img TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table "certificates" ready');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS portfolio_comments (
      id CHAR(36) PRIMARY KEY,
      content TEXT NOT NULL,
      user_name VARCHAR(100) NOT NULL,
      profile_image TEXT,
      is_pinned TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table "portfolio_comments" ready');

  await connection.query(`
    CREATE TABLE IF NOT EXISTS profiles (
      id CHAR(36) PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      username VARCHAR(100) NOT NULL,
      role ENUM('admin','user') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('✅ Table "profiles" ready');

  // Create visitor stats table
  await connection.query(`
    CREATE TABLE IF NOT EXISTS visitor_stats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      views_count INT DEFAULT 0
    )
  `);
  console.log('✅ Table "visitor_stats" ready');

  // Seed visitor stats if empty
  const [existingStats] = await connection.query('SELECT id FROM visitor_stats WHERE id = 1');
  if (existingStats.length === 0) {
    await connection.query('INSERT INTO visitor_stats (id, views_count) VALUES (1, 0)');
    console.log('✅ Initialized visitor stats row');
  }

  // Create admin user if not exists
  const email = ADMIN_EMAIL || 'admin@portfolio.com';
  const password = ADMIN_PASSWORD || 'admin123';

  const [existingAdmin] = await connection.query(
    'SELECT id FROM profiles WHERE email = ?',
    [email]
  );

  if (existingAdmin.length === 0) {
    const hashedPassword = await bcrypt.hash(password, 10);
    const adminId = randomUUID();

    await connection.query(
      'INSERT INTO profiles (id, email, password, username, role) VALUES (?, ?, ?, ?, ?)',
      [adminId, email, hashedPassword, 'admin', 'admin']
    );
    console.log(`✅ Admin user created: ${email}`);
  } else {
    console.log(`ℹ️  Admin user already exists: ${email}`);
  }

  await connection.end();
  console.log('\n🎉 Seed completed successfully!');
  console.log(`\n📌 Admin credentials:`);
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}`);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});
