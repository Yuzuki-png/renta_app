import { NextRequest } from 'next/server';
import { getAllVehicles, createVehicle } from '@/services/vehicle.service';
import { VehicleQuerySchema } from '@/lib/validations/vehicle';
import { validateQueryParams, createSuccessResponse } from '@/lib/api-utils';
import { handleApiError } from '@/lib/api-error';

// GET /api/vehicles - 車両一覧取得
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const queryParams = validateQueryParams(searchParams, VehicleQuerySchema);

    const vehicles = await getAllVehicles(queryParams);
    return createSuccessResponse(vehicles);
  } catch (error) {
    return handleApiError(error);
  }
}

// POST /api/vehicles - 車両作成
export async function POST(request: NextRequest) {
  try {
    const { VehicleCreateSchema } = await import('@/lib/validations/vehicle');
    const { validateRequestBody } = await import('@/lib/api-utils');
    const data = await validateRequestBody(request, VehicleCreateSchema);

    const vehicle = await createVehicle(data);
    return createSuccessResponse(vehicle, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
