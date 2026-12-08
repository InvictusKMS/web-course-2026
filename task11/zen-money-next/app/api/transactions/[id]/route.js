import { NextResponse } from 'next/server';
import transactionsController from '../../../../controllers/transactionsController';

export const runtime = 'nodejs';

function readId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(request, { params }) {
  const { id: rawId } = await params;
  const id = readId(rawId);
  if (!id) return NextResponse.json({ error: 'Некорректный ID.' }, { status: 400 });
  try {
    const transaction = transactionsController.getTransaction(id);
    if (!transaction) return NextResponse.json({ error: 'Транзакция не найдена.' }, { status: 404 });
    return NextResponse.json(transaction);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Ошибка сервера.' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const { id: rawId } = await params;
  const id = readId(rawId);
  if (!id) return NextResponse.json({ error: 'Некорректный ID.' }, { status: 400 });
  try {
    if (!transactionsController.getTransaction(id)) return NextResponse.json({ error: 'Транзакция не найдена.' }, { status: 404 });
    const body = await request.json();
    const result = transactionsController.editTransaction(id, body);
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result.data);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Некорректный JSON или ошибка сервера.' }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  const { id: rawId } = await params;
  const id = readId(rawId);
  if (!id) return NextResponse.json({ error: 'Некорректный ID.' }, { status: 400 });
  try {
    if (!transactionsController.removeTransaction(id)) return NextResponse.json({ error: 'Транзакция не найдена.' }, { status: 404 });
    return NextResponse.json({ message: 'Транзакция удалена.' });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось удалить транзакцию.' }, { status: 500 });
  }
}
