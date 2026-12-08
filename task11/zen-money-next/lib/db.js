const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(process.cwd(), 'zen-money.sqlite');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
    UNIQUE(name, type)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL CHECK(amount > 0),
    type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
    description TEXT NOT NULL DEFAULT '',
    date TEXT NOT NULL,
    category_id INTEGER NOT NULL,
    FOREIGN KEY(category_id) REFERENCES categories(id)
  );
`);

const categoryCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
if (categoryCount === 0) {
  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  const seed = db.transaction(() => {
    [['Зарплата', 'income'], ['Подработка', 'income'], ['Подарки', 'income'], ['Продукты', 'expense'], ['Транспорт', 'expense'], ['Развлечения', 'expense'], ['Жильё', 'expense'], ['Здоровье', 'expense']]
      .forEach((item) => insert.run(...item));
  });
  seed();
}

module.exports = db;
