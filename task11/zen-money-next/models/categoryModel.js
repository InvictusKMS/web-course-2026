const db = require('../lib/db');

function getAllCategories() {
  return db.prepare('SELECT id, name, type FROM categories ORDER BY type, name').all();
}

function createCategory(name, type) {
  const result = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
  return db.prepare('SELECT id, name, type FROM categories WHERE id = ?').get(result.lastInsertRowid);
}

function getCategoryById(id) {
  return db.prepare('SELECT id, name, type FROM categories WHERE id = ?').get(id);
}

module.exports = { getAllCategories, createCategory, getCategoryById };
