/* The trucks: where they are, and whether they are about to hit someone. */
import { LANES, TRUCK_SPACING } from './settings.js';

const OFF_SCREEN = 86; // trucks appear this far off the left edge, so nobody sees them pop in

export function createTraffic(roadWidth) {
  const perLane = Math.ceil((roadWidth + 90) / TRUCK_SPACING) + 1;
  return LANES.flatMap(({ row, speed, trucks }, lane) =>
    Array.from({ length: perLane }, (_, i) => {
      const label = trucks[i % trucks.length];
      return {
        row,
        speed,
        label,
        length: label.length * 8 + 22,
        position: i * TRUCK_SPACING + lane * 67 + 24,
        loopLength: perLane * TRUCK_SPACING, // drive this far and you are back where you began
      };
    }),
  );
}

export function moveTraffic(trucks, seconds) {
  for (const truck of trucks) truck.position += truck.speed * seconds;
}

/** The left edge of a truck on screen. */
export function truckX({ position, loopLength }) {
  return (((position % loopLength) + loopLength) % loopLength) - OFF_SCREEN;
}

/** Is a truck on top of the frog? It has to overlap a little, so near misses are misses. */
export function isHit(trucks, row, frogX) {
  return trucks.some((truck) => {
    const x = truckX(truck);
    return truck.row === row && x + 3 < frogX + 19 && x + truck.length - 3 > frogX + 5;
  });
}

/** Will a truck be in this spot some seconds from now? "margin" adds room for nerves. */
export function willBeHit(trucks, row, frogX, seconds, margin) {
  return trucks.some((truck) => {
    if (truck.row !== row) return false;
    const x = truckX(truck) + truck.speed * seconds;
    return [-truck.loopLength, 0, truck.loopLength].some(
      (lap) => x + lap < frogX + 19 + margin && x + lap + truck.length > frogX + 5 - margin,
    );
  });
}
