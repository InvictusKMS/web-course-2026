const transactionModel = require('../models/transactionModel');
const categoryModel = require('../models/categoryModel');

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateTransaction(body) {
  const amount = Number(body.amount);
  const type = body.type;
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const date = body.date;
  const categoryId = Number(body.category_id);

  if (!Number.isFinite(amount) || amount <= 0) return 'Сумма должна быть положительным числом.';
  if (!['income', 'expense'].includes(type)) return 'Тип должен быть income или expense.';
  if (!validDate(date)) return 'Укажите корректную дату в формате ГГГГ-ММ-ДД.';
  if (!Number.isInteger(categoryId) || categoryId <= 0) return 'Выберите категорию.';
  const category = categoryModel.getCategoryById(categoryId);
  if (!category) return 'Выбранная категория не существует.';
  if (category.type !== type) return 'Тип категории должен совпадать с типом операции.';
  if (description.length > 200) return 'Описание не должно превышать 200 символов.';

  return null;
}

function normalize(body) {
  return {
    amount: Number(body.amount),
    type: body.type,
    description: typeof body.description === 'string' ? body.description.trim() : '',
    date: body.date,
    category_id: Number(body.category_id)
  };
}

function listTransactions(filters) {
  return transactionModel.getTransactions(filters);
}

function getTransaction(id) {
  return transactionModel.getTransactionById(id);
}

function addTransaction(body) {
  const error = validateTransaction(body);
  if (error) return { error };
  return { data: transactionModel.createTransaction(normalize(body)) };
}

function editTransaction(id, body) {
  const error = validateTransaction(body);
  if (error) return { error };
  return { data: transactionModel.updateTransaction(id, normalize(body)) };
}

function removeTransaction(id) {
  return transactionModel.deleteTransaction(id);
}

module.exports = { listTransactions, getTransaction, addTransaction, editTransaction, removeTransaction };
