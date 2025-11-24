import { NextRequest } from 'next/server';
import { getDamageById, updateDamage, deleteDamage } from '@/services/damage.service';
import { DamageUpdateSchema } from '@/lib/validations/damage';
import { validateRequestBody, createSuccessResponse, parseId } from '@/lib/api-utils';
import { handleApiError } from '@/lib/api-error';

// GET /api/damages/[id] - 損傷記録詳細取得
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const damage = await getDamageById(parseId(id));
    return createSuccessResponse(damage);
  } catch (error) {
    return handleApiError(error);
  }
}

// PUT /api/damages/[id] - 損傷記録更新
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await validateRequestBody(request, DamageUpdateSchema);

    const damage = await updateDamage(parseId(id), data);
    return createSuccessResponse(damage);
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/damages/[id] - 損傷記録削除
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteDamage(parseId(id));
    return createSuccessResponse({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
