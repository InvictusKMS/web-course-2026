const categoryModel = require('../models/categoryModel');

function listCategories() {
  return categoryModel.getAllCategories();
}

function addCategory(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const type = body.type;
  if (!name || name.length > 40) return { error: 'Название категории должно содержать от 1 до 40 символов.' };
  if (!['income', 'expense'].includes(type)) return { error: 'Тип категории должен быть income или expense.' };
  try {
    return { data: categoryModel.createCategory(name, type) };
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') return { error: 'Такая категория уже существует.', status: 409 };
    throw error;
  }
}

module.exports = { listCategories, addCategory };
