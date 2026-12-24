export const EXAMPLE_TOTAL = 50000;
export const TILE_VALUE = 2500;

export function allocationExample(buffer: number, expense: number, stage: number) {
  const reserved = Math.round(Math.min(EXAMPLE_TOTAL, Math.max(0, Number.isFinite(buffer) ? buffer : 0)) / TILE_VALUE) * TILE_VALUE;
  const requested = Math.round(Math.min(EXAMPLE_TOTAL, Math.max(0, Number.isFinite(expense) ? expense : 0)) / TILE_VALUE) * TILE_VALUE;
  const paid = stage >= 2 ? Math.min(reserved, requested) : 0;
  return {
    stage,
    buffer: stage === 0 ? 0 : reserved - paid,
    goal: stage === 0 ? EXAMPLE_TOTAL : EXAMPLE_TOTAL - reserved,
    paid,
    shortfall: stage >= 2 ? Math.max(0, requested - reserved) : 0,
    reserved,
    expense: requested
  };
}

export type AllocationExample = ReturnType<typeof allocationExample>;

export function allocationTiles(model: AllocationExample) {
  const reservedCount = model.reserved / TILE_VALUE;
  const remainingCount = model.buffer / TILE_VALUE;
  const layers = [0, 0, 0];
  return Array.from({ length: EXAMPLE_TOTAL / TILE_VALUE }, (_, index) => {
    // Stable tile identities: expenses use the top of the buffer, never the goal.
    const destination = model.stage === 0 ? 1
      : index >= reservedCount ? 1
      : index < remainingCount ? 0 : 2;
    return { destination, layer: layers[destination]++ };
  });
}
