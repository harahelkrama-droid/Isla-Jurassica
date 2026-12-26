export type ScreenView = 'title' | 'park' | 'harbor' | 'arena_lobby' | 'arena_battle';

export type DinoDiet = 'herbivoro' | 'carnivoro';
export type DinoClass = 'herbivoro' | 'carnivoro' | 'anfibio';
export type DinoRarity = 'comum' | 'raro' | 'epico' | 'lendario';

export type DinoSpeciesId =
  | 'triceratops'
  | 'stegosaurus'
  | 'brachiosaurus'
  | 'parasaurolophus'
  | 'ankylosaurus'
  | 'trex'
  | 'velociraptor'
  | 'dilophosaurus'
  | 'carnotaurus'
  | 'spinosaurus';

export interface DinoSpecies {
  id: DinoSpeciesId;
  name: string;
  diet: DinoDiet;
  dinoClass: DinoClass;
  rarity: DinoRarity;
  baseHp: number;
  baseAtkMin: number;
  baseAtkMax: number;
  coinRate: number; // coins per collection cycle
  coinIntervalSec: number;
  feedCostBase: number;
  priceCoins: number;
  priceCash: number;
  requiredLevel: number;
  description: string;
  specialName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  footprint: number; // 1 = 1x1, 2 = 2x2
}

export interface OwnedDino {
  uid: string;
  speciesId: DinoSpeciesId;
  nickname: string;
  level: number; // 1..40
  stars: number; // 1..4 (evolves every 10 levels)
  x: number;
  y: number;
  lastCollected: number;
  feedProgress: number; // 0..3 feeds to level up
  wins: number;
  isEgg?: boolean;
  incubateProgress?: number; // 0..3 taps to hatch
}

export type StructureKind = 'building' | 'decoration' | 'road';

export interface StructureDefinition {
  id: string;
  name: string;
  kind: StructureKind;
  description: string;
  priceCoins: number;
  priceCash: number;
  requiredLevel: number;
  coinIncome: number; // per cycle
  intervalSec: number;
  bonusPercent: number; // boosts adjacent dinosaurs & buildings
  color: string;
  roofColor: string;
  glyph: 'visitor' | 'burger' | 'lab' | 'souvenir' | 'torch' | 'fossil' | 'amber' | 'palm' | 'road' | 'gate';
}

export interface PlacedStructure {
  uid: string;
  defId: string;
  x: number;
  y: number;
  lastCollected: number;
}

export interface JungleObstacle {
  uid: string;
  x: number;
  y: number;
  variant: 'tree' | 'rock' | 'ruins';
  clearCost: number;
  xpReward: number;
}

export interface HarborTier {
  id: string;
  label: string;
  durationSec: number;
  yieldAmount: number;
  coinCost: number;
}

export interface HarborState {
  id: 'crops' | 'meat';
  name: string;
  level: number;
  status: 'idle' | 'producing' | 'ready';
  activeTierId: string;
  startedAt: number;
  endsAt: number;
  pendingYield: number;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: 'feed' | 'collect' | 'harbor' | 'battle_win' | 'buy_dino' | 'build' | 'clear_jungle' | 'evolve';
  target: number;
  progress: number;
  rewardCoins: number;
  rewardCash: number;
  rewardFood: number;
  rewardMeat: number;
  rewardXp: number;
  claimed: boolean;
}

export interface ArenaOpponent {
  id: string;
  name: string;
  countryCode: string;
  title: string;
  team: {
    speciesId: DinoSpeciesId;
    level: number;
    stars: number;
  }[];
  rewardFossils: number;
  rewardCoins: number;
  rewardCash: number;
  rewardXp: number;
}

export interface NeighborPark {
  id: string;
  name: string;
  level: number;
  dinoCount: number;
  ferocity: number;
  bonusCoins: number;
  bonusFood: number;
  visitedToday: boolean;
}

export interface PlacementMode {
  kind: 'dino' | 'structure';
  itemId: string;
}

export interface ToastMessage {
  id: string;
  text: string;
  kind: 'info' | 'success' | 'reward' | 'warning';
}

export interface GameState {
  level: number;
  xp: number;
  nextLevelXp: number;
  crops: number; // Folhas (herbivore food)
  meat: number;  // Carne (carnivore food)
  coins: number; // Ouro
  cash: number;  // Notas
  fossils: number; // Dentes / Fósseis (Arena currency)
  dinos: OwnedDino[];
  structures: PlacedStructure[];
  obstacles: JungleObstacle[];
  harbors: {
    crops: HarborState;
    meat: HarborState;
  };
  missions: Mission[];
  neighbors: NeighborPark[];
  arenaTeamUids: string[]; // up to 3 dino UIDs
  arenaStreak: number;
  totalWins: number;
  soundEnabled: boolean;
  parkName: string;
  lastSaved: number;
}

export interface CombatDino {
  uid: string;
  speciesId: DinoSpeciesId;
  name: string;
  level: number;
  stars: number;
  dinoClass: DinoClass;
  hp: number;
  maxHp: number;
  atkMin: number;
  atkMax: number;
  ferocity: number;
  specialName: string;
}

export type BattleMoveType = 'charge' | 'bite' | 'swipe' | 'special';
