import { NextResponse } from 'next/server';
import categoriesController from '../../../controllers/categoriesController';

export const runtime = 'nodejs';

export async function GET() {
  try {
    return NextResponse.json(categoriesController.listCategories());
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Не удалось получить категории.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const result = categoriesController.addCategory(body);
    if (result.error) return NextResponse.json({ error: result.error }, { status: result.status || 400 });
    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Некорректный JSON или ошибка сервера.' }, { status: 400 });
  }
}
