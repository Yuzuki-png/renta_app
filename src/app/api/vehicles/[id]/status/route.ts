import { NextRequest } from 'next/server';
import { updateVehicleStatus } from '@/services/vehicle.service';
import { VehicleStatusUpdateSchema } from '@/lib/validations/vehicle-status';
import { validateRequestBody, createSuccessResponse, parseId } from '@/lib/api-utils';
import { handleApiError } from '@/lib/api-error';

// PATCH /api/vehicles/[id]/status - 車両ステータス更新
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { status } = await validateRequestBody(request, VehicleStatusUpdateSchema);

    const vehicle = await updateVehicleStatus(parseId(id), status);
    return createSuccessResponse(vehicle);
  } catch (error) {
    return handleApiError(error);
  }
}
