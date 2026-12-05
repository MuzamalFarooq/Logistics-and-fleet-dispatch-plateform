export const HERO_MODES = [
  {
    id: "tracking",
    label: "Fleet tracking",
    summary: "Unit CN-04 traversing primary dispatch corridor",
  },
  {
    id: "network",
    label: "Dispatch network",
    summary: "Regional hub topology and multi-lane signal flow",
  },
  {
    id: "corridor",
    label: "Route focus",
    summary: "Optimized linehaul path with relay hand-off",
  },
];

export const LOGISTICS_HUBS = [
  {
    id: "north-hub",
    name: "North Origin",
    code: "HUB-01",
    status: "Dispatch active",
    corridor: "North Origin -> Central Relay",
    sampleFleet: "8 units staged",
    position: [-3.4, 0, 1.35],
    svg: { x: 58, y: 158 },
  },
  {
    id: "central-relay",
    name: "Central Relay",
    code: "RLY-02",
    status: "Cross-dock sync",
    corridor: "Central Relay -> Port Terminal",
    sampleFleet: "6 units in bay",
    position: [-0.95, 0, -0.85],
    svg: { x: 186, y: 82 },
  },
  {
    id: "port-terminal",
    name: "Port Terminal",
    code: "PRT-03",
    status: "Linehaul ready",
    corridor: "Port Terminal -> South Depot",
    sampleFleet: "5 units outbound",
    position: [1.55, 0, 0.9],
    svg: { x: 318, y: 142 },
  },
  {
    id: "south-depot",
    name: "South Depot",
    code: "DST-04",
    status: "Receiving window",
    corridor: "Final mile distribution",
    sampleFleet: "5 units arriving",
    position: [3.45, 0, -1.1],
    svg: { x: 422, y: 66 },
  },
];

export const SAMPLE_METRICS = [
  { label: "Active fleet (sample)", value: "18 / 24" },
  { label: "In transit (sample)", value: "42 loads" },
  { label: "Utilization (sample)", value: "91%" },
  { label: "Route status", value: "Optimized" },
];
