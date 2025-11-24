import { NextRequest } from 'next/server';
import { getVehicleById, updateVehicle, deleteVehicle } from '@/services/vehicle.service';
import { VehicleUpdateSchema } from '@/lib/validations/vehicle';
import { validateRequestBody, createSuccessResponse, parseId } from '@/lib/api-utils';
import { handleApiError } from '@/lib/api-error';

// GET /api/vehicles/[id] - 個別車両取得
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const vehicle = await getVehicleById(parseId(id));
    return createSuccessResponse(vehicle);
  } catch (error) {
    return handleApiError(error);
  }
}

// PUT /api/vehicles/[id] - 車両更新
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await validateRequestBody(request, VehicleUpdateSchema);

    const vehicle = await updateVehicle(parseId(id), data);
    return createSuccessResponse(vehicle);
  } catch (error) {
    return handleApiError(error);
  }
}

// DELETE /api/vehicles/[id] - 車両削除
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await deleteVehicle(parseId(id));
    return createSuccessResponse({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
