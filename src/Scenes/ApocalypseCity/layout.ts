import { models } from "../../assets/models";

export type Vec3 = [number, number, number];

export interface Placement {
  src: string;
  position: Vec3;
  rotation?: Vec3;
  scale?: number;
  collider?: boolean;
}

export const TILE_SIZE = 30;

const HALF = Math.PI / 2;
const QUARTER = Math.PI / 4;

const TILE_MAP = [
  "#||#||#",
  "|aac|cc|",
  "|ap|cc|",
  "#--#--#",
  "|gg|aa|",
  "|gp|ac|",
  "#||#||#",
] as const;

const SURFACE: Record<string, string> = {
  a: models.Tiles.tile_plain_asphalt,
  c: models.Tiles.tile_plain_concrete,
  g: models.Tiles.tile_plain_grass,
  p: models.Tiles.tile_park,
};

const ROAD = models.Tiles.Roads.tile_road_straight;
const CROSSROADS = models.Tiles.Roads.tile_road_intersection;

export const groundTiles: Placement[] = TILE_MAP.flatMap((line, row) =>
  Array.from(line, (cell, col): Placement => {
    const position: Vec3 = [
      (col - 3) * TILE_SIZE,
      0,
      (row - 3) * TILE_SIZE,
    ];

    if (cell === "#") return { src: CROSSROADS, position };
    if (cell === "|") return { src: ROAD, position };
    if (cell === "-") {
      return { src: ROAD, position, rotation: [0, HALF, 0] };
    }
    return { src: SURFACE[cell], position };
  })
);

const building = (
  src: string,
  x: number,
  z: number,
  rotation: number = 0
): Placement => ({
  src,
  position: [x, 0, z],
  rotation: [0, rotation, 0],
  collider: true,
});

export const buildings: Placement[] = [
  building(models.Buildings.building_block_4floor_corner, -60, -60),
  building(models.Buildings.building_block_4floor_front, -30, -60),
  building(models.Buildings.building_block_5floor, -60, -30),
  building(models.Buildings.building_office_big, 30, -60),
  building(models.Buildings.building_skyscraper, 60, -60),
  building(models.Buildings.building_office_tall, 30, -30),
  building(models.Buildings.building_office_rounded, 60, -30, HALF),
  building(models.Buildings.building_school, -60, 30),
  building(models.Buildings.building_house_block_old, -30, 30),
  building(models.Buildings.building_house_family_small, -30, 60),
  building(models.Buildings.building_hospital, 30, 30),
  building(models.Buildings.building_policestation, 60, 30),
  building(models.Buildings.building_cinema, 30, 60),
  building(models.Buildings.building_hotel, 60, 60, HALF),
];

const prop = (
  src: string,
  x: number,
  z: number,
  rotation: Vec3 = [0, 0, 0],
  y = 0,
  scale = 1,
  collider = false
): Placement => ({
  src,
  position: [x, y, z],
  rotation,
  scale,
  collider,
});

export const props: Placement[] = [
  prop(models.Apocalypse.barrier_concrete, 0, -2, [0, HALF, 0], 0, 1, true),
  prop(models.Apocalypse.barrier_concrete_demaged, 0, 0, [0, HALF, 0], 0, 1, true),
  prop(models.Apocalypse.barrier_concrete, 0, 2, [0, HALF, 0], 0, 1, true),
  prop(models.Apocalypse.truck_broken, 9, 0, [0, HALF, 0], 0, 1, true),
  prop(models.Apocalypse.traffic_lights_broken, -13, -13, [0, HALF, 0]),
  prop(models.Apocalypse.traffic_lights_broken, 13, 13, [0, -HALF, 0]),
  prop(models.Apocalypse.blood_spill, 4, 5, [0, HALF, 0], 0.04),
  prop(models.Apocalypse.body_bag, 6, -6, [0, 0.3, 0]),
  prop(models.Apocalypse.stretcher, 10, -7, [0, 0.5, 0]),

  prop(models.Apocalypse.car_broken, -90, -60, [0, 0.12, 0], 0, 1, true),
  prop(models.Apocalypse.tires, -86, -55, [0, 0.4, 0]),
  prop(models.Apocalypse.car_broken, -60, -90, [0, HALF, 0], 0, 1, true),
  prop(models.Apocalypse.car_broken, 90, -30, [0, 0.2, 0], 0, 1, true),
  prop(models.Vehicles.bus_passenger, 60, 90, [0, HALF, 0], 3.1, 1, true),
  prop(models.Apocalypse.car_broken, 0, 60, [0, 0.1, 0], 0, 1, true),
  prop(models.Apocalypse.barrel, 4, 64, [0, 0, 0]),
  prop(models.Apocalypse.barrel_empty, -4, 58, [0.12, 0, 0.1]),

  prop(models.Apocalypse.barrier_concrete, 88, 88, [0, 0, 0], 0, 1, true),
  prop(models.Apocalypse.barrier_concrete, 92, 88, [0, 0, 0], 0, 1, true),
  prop(models.Apocalypse.traffic_cone, 86, 86, [0, 0.3, 0], 0, 1.2),
  prop(models.Apocalypse.traffic_cone, 94, 86, [0, -0.2, 0], 0, 1.2),
  prop(models.Apocalypse.body_bag, -88, -88, [0, QUARTER, 0]),

  prop(models.Apocalypse.stretcher, 22, 18, [0, 0.2, 0]),
  prop(models.Apocalypse.body_bag, 26, 16, [0, 0.4, 0]),
  prop(models.Apocalypse.body_bag, 28, 20, [0, -0.3, 0]),
  prop(models.Apocalypse.blood_spill, 24, 22, [0, QUARTER, 0], 0.04),
  prop(models.Apocalypse.crate_supply, 51, 22),
  prop(models.Apocalypse.fence_wire, 52, 38),
  prop(models.Apocalypse.fence_wire, 52, 16),

  prop(models.Nature.tree_dead, -38, -38, [0, 0.4, 0], 0, 1, true),
  prop(models.Nature.tree_dry, -24, -36, [0, 1.1, 0], 0, 1, true),
  prop(models.Nature.tree_dead, -36, -22, [0, 2.2, 0.08], 0, 1, true),
  prop(models.Apocalypse.fence_wire, -30, -44),
  prop(models.Apocalypse.fence_wire, -30, -16),
  prop(models.Nature.tree_dead, -68, 52, [0, 0.8, 0], 0, 1, true),
  prop(models.Nature.tree_dry, -52, 66, [0, 2.4, 0], 0, 1, true),
  prop(models.Nature.tree_dead, -64, 68, [0, 1.6, -0.06], 0, 1, true),

  prop(models.Props.dumpster, -52, -50, [0, 0.3, 0]),
  prop(models.Props.dumpster, 42, -48, [0, -0.5, 0]),
  prop(models.Props.dumpster, -52, 42, [0, 0.8, 0]),
  prop(models.Props.dumpster, 42, 52, [0, 0.1, 0]),
  prop(models.Props.bench_old, -70, -52, [0, HALF, 0]),
  prop(models.Props.bus_stop, 70, 44, [0, -HALF, 0]),
  prop(models.Props.fire_hydrant, 15, 24, [0, 0, 0.18]),
  prop(models.Props.fire_hydrant, -15, -24, [0, 0, -0.22]),

  prop(models.Props.lamp_city, -74, -60, [0, 0, 0.08]),
  prop(models.Props.lamp_city, -16, -60, [0, 0, -0.1]),
  prop(models.Props.lamp_city, 16, -60, [0, 0, 0.14]),
  prop(models.Props.lamp_city, 74, -60, [0, 0, -0.06]),
  prop(models.Props.lamp_city, -74, 60, [0, 0, -0.12]),
  prop(models.Props.lamp_city, -16, 60, [0, 0, 0.07]),
  prop(models.Props.lamp_city, 16, 60, [0, 0, -0.15]),
  prop(models.Props.lamp_city, 74, 60, [0, 0, 0.05]),
  prop(models.Props.lamp_city, -60, -74, [0, 0, 0.1]),
  prop(models.Props.lamp_city, 60, -74, [0, 0, -0.09]),
  prop(models.Props.lamp_city, -60, 74, [0, 0, -0.11]),
  prop(models.Props.lamp_city, 60, 74, [0, 0, 0.13]),
];

export const fires: Placement[] = [
  prop(models.Apocalypse.barrel, -84, 62, [0, 0, 0.15], 0, 1),
  prop(models.Apocalypse.barrel, 84, -58, [0, 0, -0.1], 0, 1),
  prop(models.Apocalypse.barrel_empty, 8, 88, [0, 0, 0.2], 0, 1),
];

function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const DEBRIS_ZONES: Vec3[] = [
  [-90, 0, -60],
  [-90, 0, 60],
  [0, 0, -60],
  [0, 0, 60],
  [90, 0, -30],
  [90, 0, 30],
  [-60, 0, 0],
  [60, 0, 0],
  [-60, 0, -90],
  [60, 0, 90],
  [0, 0, -90],
  [0, 0, 90],
];

const DEBRIS_MODELS = [
  models.Apocalypse.barrel,
  models.Apocalypse.barrel_empty,
  models.Apocalypse.tire,
  models.Apocalypse.tires,
  models.Apocalypse.traffic_cone,
];

export const scatteredDebris: Placement[] = (() => {
  const random = seededRandom(1984);
  return DEBRIS_ZONES.flatMap((zone) =>
    Array.from({ length: 2 }, () => ({
      src: DEBRIS_MODELS[Math.floor(random() * DEBRIS_MODELS.length)],
      position: [
        zone[0] + (random() - 0.5) * 16,
        0,
        zone[2] + (random() - 0.5) * 16,
      ] as Vec3,
      rotation: [0, random() * Math.PI * 2, 0] as Vec3,
      scale: 0.9 + random() * 0.3,
    }))
  );
})();
