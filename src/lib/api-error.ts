import { NextResponse } from 'next/server';

export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ValidationError extends ApiError {
  constructor(
    message: string,
    public details?: unknown
  ) {
    super(400, message, 'VALIDATION_ERROR');
  }
}

export class NotFoundError extends ApiError {
  constructor(resource: string) {
    super(404, `${resource}が見つかりません`, 'NOT_FOUND');
  }
}

export class ConflictError extends ApiError {
  constructor(message: string) {
    super(409, message, 'CONFLICT');
  }
}

export class UnauthorizedError extends ApiError {
  constructor(message: string = '認証が必要です') {
    super(401, message, 'UNAUTHORIZED');
  }
}

export function handleApiError(error: unknown): NextResponse {
  console.error('API Error:', error);

  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code,
        details: error instanceof ValidationError ? error.details : undefined,
      },
      { status: error.statusCode }
    );
  }

  // Prisma エラーハンドリング
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as { code: string; meta?: unknown };

    switch (prismaError.code) {
      case 'P2002':
        return NextResponse.json(
          { error: '既に存在するデータです', code: 'DUPLICATE_ENTRY' },
          { status: 409 }
        );
      case 'P2025':
        return NextResponse.json(
          { error: 'データが見つかりません', code: 'NOT_FOUND' },
          { status: 404 }
        );
      case 'P2003':
        return NextResponse.json(
          { error: '関連するデータが存在しません', code: 'FOREIGN_KEY_CONSTRAINT' },
          { status: 400 }
        );
      default:
        return NextResponse.json(
          { error: 'データベースエラーが発生しました', code: 'DATABASE_ERROR' },
          { status: 500 }
        );
    }
  }

  // その他のエラー
  return NextResponse.json(
    { error: '内部サーバーエラーが発生しました', code: 'INTERNAL_SERVER_ERROR' },
    { status: 500 }
  );
}
