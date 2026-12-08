import { NextResponse } from 'next/server';
import transactionsController from '../../../controllers/transactionsController';

export const runtime = 'nodejs';

export async function GET(request) {
  try {
    const params = request.nextUrl.searchParams;
    const type = params.get('type');
    const category = params.get('category_id');
    const dateFrom = params.get('date_from');
    const dateTo = params.get('date_to');
    if (type && !['income', 'expense'].includes(type)) return NextResponse.json({ error: 'Некорректный type.' }, { status: 400 });
    if (category && (!/^\d+$/.test(category) || Number(category) < 1)) return NextResponse.json({ error: 'Некорректный category_id.' }, { status: 400 });
    const validDate = (value) => {
      if (!value) return true;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
      const date = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    };
    if (!validDate(dateFrom) || !validDate(dateTo)) return NextResponse.json({ error: 'Даты должны иметь формат YYYY-MM-DD.' }, { status: 400 });
    if (dateFrom && dateTo && dateFrom > dateTo) return NextResponse.json({ error: 'date_from не может быть позже date_to.' }, { status: 400 });
    const filters = {
      type: type || undefined,
      category_id: category ? Number(category) : undefined,
      date_from: dateFrom || undefined,
      date_to: dateTo || undefined
    };
    return NextResponse.json(transactionsController.listTransactions(filters));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось получить транзакции.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const result = transactionsController.addTransaction(body);
    if (result.error) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Некорректный JSON или ошибка сервера.' }, { status: 400 });
  }
}
