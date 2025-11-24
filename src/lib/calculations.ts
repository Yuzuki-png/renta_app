// 業務計算ロジック

/**
 * 走行距離差分を計算
 */
export function calculateOdometerDiff(currentOdometer: number, previousOdometer: number): number {
  return Math.max(0, currentOdometer - previousOdometer);
}

/**
 * 給油代を計算
 * @param fuelLevel 現在の燃料レベル (0.0 - 1.0)
 * @param pricePerLiter リッターあたりの価格
 * @param tankCapacity タンク容量（リッター）
 */
export function calculateFuelCost(
  fuelLevel: number,
  pricePerLiter: number = 160,
  tankCapacity: number = 40
): number {
  const missingFuel = Math.max(0, 1.0 - fuelLevel);
  return Math.round(missingFuel * tankCapacity * pricePerLiter);
}

/**
 * 燃料レベルから給油料金を計算
 */
export function calculateRefuelCost(fuelLevel: string): number {
  const fuelLevelMap: { [key: string]: number } = {
    EMPTY: 0.0,
    QUARTER: 0.25,
    HALF: 0.5,
    THREE_QUARTER: 0.75,
    FULL: 1.0,
  };

  const level = fuelLevelMap[fuelLevel] || 0;
  return calculateFuelCost(level);
}

/**
 * レンタル期間を計算（時間単位）
 */
export function calculateRentalDuration(startDate: Date, endDate: Date): number {
  const diffMs = endDate.getTime() - startDate.getTime();
  return Math.round(diffMs / (1000 * 60 * 60)); // 時間単位
}

/**
 * 遅延料金を計算
 */
export function calculateLateFee(
  expectedReturnDate: Date,
  actualReturnDate: Date,
  hourlyRate: number = 500
): number {
  if (actualReturnDate <= expectedReturnDate) {
    return 0;
  }

  const lateHours = calculateRentalDuration(expectedReturnDate, actualReturnDate);
  return lateHours * hourlyRate;
}

/**
 * 損傷による修理費用の見積もり
 */
export function estimateRepairCost(damageType: string, damageSize: string): number {
  const baseCosts: { [key: string]: number } = {
    SCRATCH: 15000,
    DENT: 25000,
    PAINT: 30000,
    OTHER: 20000,
  };

  const sizeMultipliers: { [key: string]: number } = {
    SMALL: 1.0,
    MEDIUM: 1.5,
    LARGE: 2.0,
  };

  const baseCost = baseCosts[damageType] || 20000;
  const multiplier = sizeMultipliers[damageSize] || 1.0;

  return Math.round(baseCost * multiplier);
}

/**
 * 総返却費用を計算
 */
export function calculateTotalReturnCost(
  rentalFee: number,
  fuelCost: number,
  lateFee: number,
  repairCosts: number[]
): {
  subtotal: number;
  tax: number;
  total: number;
  breakdown: {
    rental: number;
    fuel: number;
    late: number;
    repair: number;
  };
} {
  const repairTotal = repairCosts.reduce((sum, cost) => sum + cost, 0);
  const subtotal = rentalFee + fuelCost + lateFee + repairTotal;
  const tax = Math.round(subtotal * 0.1); // 10%税
  const total = subtotal + tax;

  return {
    subtotal,
    tax,
    total,
    breakdown: {
      rental: rentalFee,
      fuel: fuelCost,
      late: lateFee,
      repair: repairTotal,
    },
  };
}
