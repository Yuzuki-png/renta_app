import { NextRequest } from 'next/server';
import { z } from 'zod';
import { ValidationError } from './api-error';

export async function validateRequestBody<T extends z.ZodSchema>(
  request: NextRequest,
  schema: T
): Promise<z.infer<T>> {
  try {
    const body = await request.json();
    return schema.parse(body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ValidationError('リクエストデータが正しくありません', {
        issues: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
          code: issue.code,
        })),
      });
    }
    throw new ValidationError('JSONの形式が正しくありません');
  }
}

export function validateQueryParams<T extends z.ZodSchema>(
  searchParams: URLSearchParams,
  schema: T
): z.infer<T> {
  try {
    const params = Object.fromEntries(searchParams.entries());
    return schema.parse(params);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ValidationError('クエリパラメータが正しくありません', {
        issues: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
          code: issue.code,
        })),
      });
    }
    throw new ValidationError('クエリパラメータの形式が正しくありません');
  }
}

export function createSuccessResponse<T>(data: T, status: number = 200) {
  return Response.json(data, { status });
}

export function parseId(id: string | null): string {
  if (!id) {
    throw new ValidationError('IDが指定されていません');
  }
  return id;
}
