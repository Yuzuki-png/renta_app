import { NextRequest } from 'next/server';
import { getAllDamages, createDamage } from '@/services/damage.service';
import { DamageQuerySchema } from '@/lib/validations/damage';
import { validateQueryParams, createSuccessResponse, validateRequestBody } from '@/lib/api-utils';
import { handleApiError } from '@/lib/api-error';

// GET /api/damages - 損傷記録一覧取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = validateQueryParams(searchParams, DamageQuerySchema);

    const damages = await getAllDamages(queryParams);
    return createSuccessResponse(damages);
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/damages - 損傷記録作成
export async function POST(request: NextRequest) {
  try {
    const { DamageCreateSchema } = await import('@/lib/validations/damage');
    const data = await validateRequestBody(request, DamageCreateSchema);

    const damage = await createDamage(data);
    return createSuccessResponse(damage, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
