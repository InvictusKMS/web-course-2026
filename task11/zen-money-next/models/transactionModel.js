const db = require('../lib/db');

const selectFields = `
  SELECT t.id, t.amount, t.type, t.description, t.date, t.category_id,
         c.name AS category_name
  FROM transactions t
  JOIN categories c ON c.id = t.category_id
`;

function getTransactions(filters = {}) {
  const conditions = [];
  const values = [];
  if (filters.type) { conditions.push('t.type = ?'); values.push(filters.type); }
  if (filters.category_id) { conditions.push('t.category_id = ?'); values.push(filters.category_id); }
  if (filters.date_from) { conditions.push('t.date >= ?'); values.push(filters.date_from); }
  if (filters.date_to) { conditions.push('t.date <= ?'); values.push(filters.date_to); }
  const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
  return db.prepare(`${selectFields}${where} ORDER BY t.date DESC, t.id DESC`).all(...values);
}

function getTransactionById(id) {
  return db.prepare(`${selectFields} WHERE t.id = ?`).get(id);
}

function createTransaction(data) {
  const result = db.prepare(`
    INSERT INTO transactions (amount, type, description, date, category_id)
    VALUES (@amount, @type, @description, @date, @category_id)
  `).run(data);
  return getTransactionById(result.lastInsertRowid);
}

function updateTransaction(id, data) {
  const result = db.prepare(`
    UPDATE transactions
    SET amount = @amount, type = @type, description = @description,
        date = @date, category_id = @category_id
    WHERE id = @id
  `).run({ ...data, id });
  return result.changes ? getTransactionById(id) : null;
}

function deleteTransaction(id) {
  return db.prepare('DELETE FROM transactions WHERE id = ?').run(id).changes > 0;
}

module.exports = { getTransactions, getTransactionById, createTransaction, updateTransaction, deleteTransaction };
