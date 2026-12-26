import { useCallback, useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  DINO_SPECIES,
  HARBOR_TIERS,
  INITIAL_MISSIONS,
  INITIAL_NEIGHBORS,
  INITIAL_OBSTACLES,
  STRUCTURE_MAP,
  getDinoStats,
  getStarsForLevel,
} from '../data/gameData';
import { sound } from '../services/sound';
import {
  ArenaOpponent,
  DinoSpeciesId,
  GameState,
  Mission,
  OwnedDino,
  PlacedStructure,
  ToastMessage,
} from '../types/game';

const STORAGE_KEY = 'isla_jurassica_save_v1';

function makeInitialState(): GameState {
  const now = Date.now();
  return {
    level: 1,
    xp: 45,
    nextLevelXp: 160,
    crops: 180,
    meat: 180,
    coins: 1600,
    cash: 8,
    fossils: 240,
    dinos: [
      {
        uid: 'dino_starter_egg',
        speciesId: 'triceratops',
        nickname: 'Ovo de Tricerátopo',
        level: 1,
        stars: 1,
        x: 4,
        y: 4,
        lastCollected: now,
        feedProgress: 0,
        wins: 0,
        isEgg: true,
        incubateProgress: 0,
      },
    ],
    structures: [
      { uid: 'str_road_1', defId: 'road_stone', x: 4, y: 8, lastCollected: now },
      { uid: 'str_road_2', defId: 'road_stone', x: 4, y: 7, lastCollected: now },
      { uid: 'str_road_3', defId: 'road_stone', x: 4, y: 6, lastCollected: now },
      { uid: 'str_road_4', defId: 'road_stone', x: 4, y: 5, lastCollected: now },
      { uid: 'str_vc_1', defId: 'visitor_center', x: 6, y: 5, lastCollected: now - 35000 },
      { uid: 'str_torch_1', defId: 'deco_torch', x: 3, y: 5, lastCollected: now },
      { uid: 'str_palm_1', defId: 'deco_palm', x: 5, y: 6, lastCollected: now },
    ],
    obstacles: INITIAL_OBSTACLES,
    harbors: {
      crops: {
        id: 'crops',
        name: 'Porto de Plantações',
        level: 1,
        status: 'ready',
        activeTierId: 't1',
        startedAt: now - 25000,
        endsAt: now - 1000,
        pendingYield: 60,
      },
      meat: {
        id: 'meat',
        name: 'Porto de Carnes',
        level: 1,
        status: 'idle',
        activeTierId: 't1',
        startedAt: 0,
        endsAt: 0,
        pendingYield: 0,
      },
    },
    missions: INITIAL_MISSIONS,
    neighbors: INITIAL_NEIGHBORS,
    arenaTeamUids: ['dino_starter_trike', 'dino_starter_raptor'],
    arenaStreak: 0,
    totalWins: 0,
    soundEnabled: true,
    parkName: 'Isla Jurássica',
    lastSaved: now,
  };
}

function advanceMissionList(missions: Mission[], type: Mission['type'], amount = 1): Mission[] {
  return missions.map((m) => {
    if (m.type !== type || m.claimed || m.progress >= m.target) return m;
    return { ...m, progress: Math.min(m.target, m.progress + amount) };
  });
}

function applyXp(state: GameState, gain: number): { level: number; xp: number; nextLevelXp: number; leveledUp: boolean } {
  let { level, xp, nextLevelXp } = state;
  xp += gain;
  let leveledUp = false;
  while (xp >= nextLevelXp) {
    xp -= nextLevelXp;
    level += 1;
    nextLevelXp = Math.round(nextLevelXp * 1.45);
    leveledUp = true;
  }
  return { level, xp, nextLevelXp, leveledUp };
}

export function getAdjacencyBonus(state: GameState, x: number, y: number): number {
  let bonus = 0;
  for (const s of state.structures) {
    const dist = Math.abs(s.x - x) + Math.abs(s.y - y);
    if (dist > 0 && dist <= 2) {
      const def = STRUCTURE_MAP[s.defId];
      if (def) bonus += def.bonusPercent;
    }
  }
  return Math.min(100, bonus);
}

export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GameState>;
        if (parsed && Array.isArray(parsed.dinos) && parsed.harbors) {
          return { ...makeInitialState(), ...parsed };
        }
      }
    } catch {
      // ignore corrupted save
    }
    return makeInitialState();
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const pushToast = useCallback((text: string, kind: ToastMessage['kind'] = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, text, kind }, ...prev.slice(0, 2)]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  // Sync sound engine
  useEffect(() => {
    sound.enabled = state.soundEnabled;
  }, [state.soundEnabled]);

  // Persist save
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastSaved: Date.now() }));
    } catch {
      // storage full
    }
  }, [state]);

  // 1s heartbeat for harbor timers and collectible bubbles
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      setState((prev) => {
        let changed = false;
        const harbors = { ...prev.harbors };
        (['crops', 'meat'] as const).forEach((key) => {
          if (harbors[key].status === 'producing' && now >= harbors[key].endsAt) {
            harbors[key] = { ...harbors[key], status: 'ready' };
            changed = true;
          }
        });
        return changed ? { ...prev, harbors } : prev;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const isTileOccupied = useCallback(
    (x: number, y: number): boolean => {
      return (
        state.dinos.some((d) => d.x === x && d.y === y) ||
        state.structures.some((s) => s.x === x && s.y === y) ||
        state.obstacles.some((o) => o.x === x && o.y === y)
      );
    },
    [state.dinos, state.structures, state.obstacles]
  );

  const collectDinoCoins = useCallback(
    (uid: string) => {
      const now = Date.now();
      let gained = 0;
      let xpInfo = { leveledUp: false, level: 1 };
      setState((prev) => {
        const dino = prev.dinos.find((d) => d.uid === uid);
        if (!dino) return prev;
        const sp = DINO_SPECIES[dino.speciesId];
        if ((now - dino.lastCollected) / 1000 < sp.coinIntervalSec) return prev;
        const stats = getDinoStats(dino.speciesId, dino.level, dino.stars);
        const bonus = getAdjacencyBonus(prev, dino.x, dino.y);
        gained = Math.round(stats.coinYield * (1 + bonus / 100));
        const res = applyXp(prev, 18);
        xpInfo = res;
        return {
          ...prev,
          coins: prev.coins + gained,
          cash: res.leveledUp ? prev.cash + 2 : prev.cash,
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          dinos: prev.dinos.map((d) => (d.uid === uid ? { ...d, lastCollected: now } : d)),
          missions: advanceMissionList(prev.missions, 'collect', 1),
        };
      });
      if (gained > 0) {
        sound.playCoin();
        pushToast(`+${gained} moedas coletadas!`, 'reward');
        if (xpInfo.leveledUp) {
          sound.playLevelUp();
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
          pushToast(`Nível ${xpInfo.level} alcançado! +2 Notas`, 'success');
        }
      }
    },
    [pushToast]
  );

  const collectStructureCoins = useCallback(
    (uid: string) => {
      const now = Date.now();
      let gained = 0;
      let xpInfo = { leveledUp: false, level: 1 };
      setState((prev) => {
        const st = prev.structures.find((s) => s.uid === uid);
        if (!st) return prev;
        const def = STRUCTURE_MAP[st.defId];
        if (!def || def.coinIncome <= 0) return prev;
        if ((now - st.lastCollected) / 1000 < def.intervalSec) return prev;
        const bonus = getAdjacencyBonus(prev, st.x, st.y);
        gained = Math.round(def.coinIncome * (1 + bonus / 100));
        const res = applyXp(prev, 15);
        xpInfo = res;
        return {
          ...prev,
          coins: prev.coins + gained,
          cash: res.leveledUp ? prev.cash + 2 : prev.cash,
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          structures: prev.structures.map((s) => (s.uid === uid ? { ...s, lastCollected: now } : s)),
          missions: advanceMissionList(prev.missions, 'collect', 1),
        };
      });
      if (gained > 0) {
        sound.playCoin();
        pushToast(`+${gained} moedas coletadas!`, 'reward');
        if (xpInfo.leveledUp) {
          sound.playLevelUp();
          confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
          pushToast(`Nível ${xpInfo.level} alcançado! +2 Notas`, 'success');
        }
      }
    },
    [pushToast]
  );

  const hatchEgg = useCallback(
    (uid: string) => {
      let hatched = false;
      setState((prev) => {
        const updated = prev.dinos.map((d) => {
          if (d.uid !== uid || !d.isEgg) return d;
          const nextProg = (d.incubateProgress || 0) + 1;
          if (nextProg >= 3) {
            hatched = true;
            return {
              ...d,
              isEgg: false,
              incubateProgress: 3,
              nickname: 'Tricerátopo',
              level: 1,
            };
          }
          return { ...d, incubateProgress: nextProg };
        });
        return { ...prev, dinos: updated };
      });

      if (hatched) {
        sound.playLevelUp();
        confetti({ particleCount: 90, spread: 75, origin: { y: 0.5 } });
        pushToast('O ovo chocou! Um bebê Tricerátopo nasceu no parque!', 'success');
      } else {
        sound.playClick();
        pushToast('O ovo está esquentando e balançando!', 'info');
      }
    },
    [pushToast]
  );

  const feedDino = useCallback(
    (uid: string): boolean => {
      const dino = state.dinos.find((d) => d.uid === uid);
      if (!dino) return false;
      if (dino.level >= 40) {
        pushToast('Este dinossauro já está no nível máximo (40)!', 'info');
        return false;
      }
      const sp = DINO_SPECIES[dino.speciesId];
      const stats = getDinoStats(dino.speciesId, dino.level, dino.stars);
      const isHerb = sp.diet === 'herbivoro';
      const available = isHerb ? state.crops : state.meat;
      if (available < stats.feedCost) {
        pushToast(
          isHerb
            ? `Folhas insuficientes! Visite o Porto de Plantações.`
            : `Carne insuficiente! Visite o Porto de Carnes.`,
          'warning'
        );
        return false;
      }

      let evolved = false;
      let leveledDino = false;
      let newDinoLvl = dino.level;
      let newStars = dino.stars;
      let playerLeveledUp = false;
      let newPlayerLvl = state.level;

      setState((prev) => {
        const res = applyXp(prev, 22);
        playerLeveledUp = res.leveledUp;
        newPlayerLvl = res.level;
        const updatedDinos = prev.dinos.map((d) => {
          if (d.uid !== uid) return d;
          let prog = d.feedProgress + 1;
          let lvl = d.level;
          let stars = d.stars;
          if (prog >= 3) {
            prog = 0;
            lvl = Math.min(40, lvl + 1);
            leveledDino = true;
            const targetStars = getStarsForLevel(lvl);
            if (targetStars > stars) {
              stars = targetStars;
              evolved = true;
            }
          }
          newDinoLvl = lvl;
          newStars = stars;
          return { ...d, feedProgress: prog, level: lvl, stars };
        });

        let missions = advanceMissionList(prev.missions, 'feed', 1);
        if (evolved) missions = advanceMissionList(missions, 'evolve', 1);

        return {
          ...prev,
          crops: isHerb ? prev.crops - stats.feedCost : prev.crops,
          meat: isHerb ? prev.meat : prev.meat - stats.feedCost,
          cash: res.leveledUp ? prev.cash + 2 : prev.cash,
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          dinos: updatedDinos,
          missions,
        };
      });

      sound.playFeed();
      if (evolved) {
        sound.playLevelUp();
        confetti({ particleCount: 95, spread: 75, origin: { y: 0.5 } });
        pushToast(`${sp.name} evoluiu para ${newStars} estrelas!`, 'success');
      } else if (leveledDino) {
        sound.playRoar(1.05);
        pushToast(`${sp.name} subiu para o nível ${newDinoLvl}!`, 'success');
      } else {
        pushToast(`${sp.name} alimentado (+1/3)`, 'info');
      }
      if (playerLeveledUp) {
        pushToast(`Parque nível ${newPlayerLvl}! +2 Notas`, 'reward');
      }
      return true;
    },
    [pushToast, state.crops, state.dinos, state.level, state.meat]
  );

  const evolveInstant = useCallback(
    (uid: string) => {
      const dino = state.dinos.find((d) => d.uid === uid);
      if (!dino || dino.stars >= 4) return;
      const costCash = dino.stars * 4;
      if (state.cash < costCash) {
        pushToast(`Precisa de ${costCash} Notas para acelerar a evolução.`, 'warning');
        return;
      }
      const nextLevel = dino.stars * 10 + 1;
      const sp = DINO_SPECIES[dino.speciesId];
      setState((prev) => ({
        ...prev,
        cash: prev.cash - costCash,
        dinos: prev.dinos.map((d) =>
          d.uid === uid
            ? { ...d, level: Math.max(d.level, nextLevel), stars: Math.min(4, d.stars + 1), feedProgress: 0 }
            : d
        ),
        missions: advanceMissionList(prev.missions, 'evolve', 1),
      }));
      sound.playLevelUp();
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
      pushToast(`${sp.name} evoluiu instantaneamente!`, 'success');
    },
    [pushToast, state.cash, state.dinos]
  );

  const placeDino = useCallback(
    (speciesId: DinoSpeciesId, x: number, y: number): boolean => {
      const sp = DINO_SPECIES[speciesId];
      if (!sp) return false;
      if (isTileOccupied(x, y)) {
        pushToast('Espaço ocupado! Escolha uma área livre da clareira.', 'warning');
        return false;
      }
      if (state.coins < sp.priceCoins || state.cash < sp.priceCash) {
        pushToast('Moedas ou Notas insuficientes!', 'warning');
        return false;
      }
      const uid = `dino_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      const newDino: OwnedDino = {
        uid,
        speciesId,
        nickname: sp.name,
        level: 1,
        stars: 1,
        x,
        y,
        lastCollected: Date.now(),
        feedProgress: 0,
        wins: 0,
      };
      setState((prev) => {
        const res = applyXp(prev, 55);
        return {
          ...prev,
          coins: prev.coins - sp.priceCoins,
          cash: prev.cash - sp.priceCash + (res.leveledUp ? 2 : 0),
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          dinos: [...prev.dinos, newDino],
          arenaTeamUids: prev.arenaTeamUids.length < 3 ? [...prev.arenaTeamUids, uid] : prev.arenaTeamUids,
          missions: advanceMissionList(prev.missions, 'buy_dino', 1),
        };
      });
      sound.playRoar(sp.diet === 'carnivoro' ? 0.9 : 1.15);
      confetti({ particleCount: 55, spread: 60, origin: { y: 0.55 } });
      pushToast(`${sp.name} adicionado ao parque!`, 'success');
      return true;
    },
    [isTileOccupied, pushToast, state.cash, state.coins]
  );

  const placeStructure = useCallback(
    (defId: string, x: number, y: number): boolean => {
      const def = STRUCTURE_MAP[defId];
      if (!def) return false;
      if (isTileOccupied(x, y)) {
        pushToast('Espaço ocupado! Escolha uma área livre.', 'warning');
        return false;
      }
      if (state.coins < def.priceCoins || state.cash < def.priceCash) {
        pushToast('Moedas ou Notas insuficientes!', 'warning');
        return false;
      }
      const newStruct: PlacedStructure = {
        uid: `str_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        defId,
        x,
        y,
        lastCollected: Date.now(),
      };
      setState((prev) => {
        const res = applyXp(prev, def.kind === 'road' ? 8 : 32);
        return {
          ...prev,
          coins: prev.coins - def.priceCoins,
          cash: prev.cash - def.priceCash + (res.leveledUp ? 2 : 0),
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          structures: [...prev.structures, newStruct],
          missions: advanceMissionList(prev.missions, 'build', 1),
        };
      });
      sound.playHarvest();
      pushToast(`${def.name} construído!`, 'success');
      return true;
    },
    [isTileOccupied, pushToast, state.cash, state.coins]
  );

  const clearObstacle = useCallback(
    (uid: string) => {
      const obs = state.obstacles.find((o) => o.uid === uid);
      if (!obs) return;
      if (state.coins < obs.clearCost) {
        pushToast(`Precisa de ${obs.clearCost} moedas para limpar esta área.`, 'warning');
        return;
      }
      setState((prev) => {
        const res = applyXp(prev, obs.xpReward);
        return {
          ...prev,
          coins: prev.coins - obs.clearCost,
          cash: res.leveledUp ? prev.cash + 2 : prev.cash,
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          obstacles: prev.obstacles.filter((o) => o.uid !== uid),
          missions: advanceMissionList(prev.missions, 'clear_jungle', 1),
        };
      });
      sound.playHarvest();
      pushToast(`Área limpa! +${obs.xpReward} XP`, 'success');
    },
    [pushToast, state.coins, state.obstacles]
  );

  const startHarbor = useCallback(
    (harborId: 'crops' | 'meat', tierId: string) => {
      const tier = HARBOR_TIERS.find((t) => t.id === tierId);
      const harbor = state.harbors[harborId];
      if (!tier || harbor.status !== 'idle') return;
      if (state.coins < tier.coinCost) {
        pushToast(`Precisa de ${tier.coinCost} moedas para ativar este barco.`, 'warning');
        return;
      }
      const now = Date.now();
      const yieldBonus = 1 + (harbor.level - 1) * 0.35;
      const pendingYield = Math.round(tier.yieldAmount * yieldBonus);
      setState((prev) => ({
        ...prev,
        coins: prev.coins - tier.coinCost,
        harbors: {
          ...prev.harbors,
          [harborId]: {
            ...prev.harbors[harborId],
            status: 'producing',
            activeTierId: tierId,
            startedAt: now,
            endsAt: now + tier.durationSec * 1000,
            pendingYield,
          },
        },
        missions: advanceMissionList(prev.missions, 'harbor', 1),
      }));
      sound.playClick();
      pushToast(`Navio enviado! ${pendingYield} ${harborId === 'crops' ? 'folhas' : 'carnes'} em ${tier.label}.`, 'info');
    },
    [pushToast, state.coins, state.harbors]
  );

  const collectHarbor = useCallback(
    (harborId: 'crops' | 'meat') => {
      const harbor = state.harbors[harborId];
      if (harbor.status !== 'ready') return;
      const amount = harbor.pendingYield;
      setState((prev) => {
        const res = applyXp(prev, 28);
        return {
          ...prev,
          crops: harborId === 'crops' ? prev.crops + amount : prev.crops,
          meat: harborId === 'meat' ? prev.meat + amount : prev.meat,
          cash: res.leveledUp ? prev.cash + 2 : prev.cash,
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          harbors: {
            ...prev.harbors,
            [harborId]: {
              ...prev.harbors[harborId],
              status: 'idle',
              startedAt: 0,
              endsAt: 0,
              pendingYield: 0,
            },
          },
          missions: advanceMissionList(prev.missions, 'harbor', 1),
        };
      });
      sound.playHarvest();
      pushToast(`+${amount} ${harborId === 'crops' ? 'Folhas' : 'Carnes'} coletadas!`, 'reward');
    },
    [pushToast, state.harbors]
  );

  const upgradeHarbor = useCallback(
    (harborId: 'crops' | 'meat') => {
      const harbor = state.harbors[harborId];
      const cost = harbor.level * 1200;
      if (state.coins < cost) {
        pushToast(`Precisa de ${cost} moedas para melhorar o porto.`, 'warning');
        return;
      }
      setState((prev) => ({
        ...prev,
        coins: prev.coins - cost,
        harbors: {
          ...prev.harbors,
          [harborId]: { ...prev.harbors[harborId], level: prev.harbors[harborId].level + 1 },
        },
      }));
      sound.playLevelUp();
      pushToast(`${harbor.name} melhorado para nível ${harbor.level + 1}! (+35% produção)`, 'success');
    },
    [pushToast, state.coins, state.harbors]
  );

  const instantFinishHarbor = useCallback(
    (harborId: 'crops' | 'meat') => {
      if (state.harbors[harborId].status !== 'producing') return;
      if (state.cash < 1) {
        pushToast('Precisa de 1 Nota para acelerar o barco.', 'warning');
        return;
      }
      setState((prev) => ({
        ...prev,
        cash: prev.cash - 1,
        harbors: {
          ...prev.harbors,
          [harborId]: { ...prev.harbors[harborId], status: 'ready', endsAt: Date.now() },
        },
      }));
      sound.playCoin();
      pushToast('Remessa chegou mais rápido!', 'success');
    },
    [pushToast, state.cash, state.harbors]
  );

  const claimMission = useCallback(
    (missionId: string) => {
      const m = state.missions.find((x) => x.id === missionId);
      if (!m || m.claimed || m.progress < m.target) return;
      setState((prev) => {
        const res = applyXp(prev, m.rewardXp);
        return {
          ...prev,
          coins: prev.coins + m.rewardCoins,
          cash: prev.cash + m.rewardCash + (res.leveledUp ? 2 : 0),
          crops: prev.crops + m.rewardFood,
          meat: prev.meat + m.rewardMeat,
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          missions: prev.missions.map((x) => (x.id === missionId ? { ...x, claimed: true } : x)),
        };
      });
      sound.playLevelUp();
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.5 } });
      pushToast(`Recompensa resgatada: +${m.rewardCoins} ouro e +${m.rewardCash} notas!`, 'reward');
    },
    [pushToast, state.missions]
  );

  const toggleArenaTeamDino = useCallback((uid: string) => {
    sound.playClick();
    setState((prev) => {
      if (prev.arenaTeamUids.includes(uid)) {
        return { ...prev, arenaTeamUids: prev.arenaTeamUids.filter((id) => id !== uid) };
      }
      if (prev.arenaTeamUids.length >= 3) {
        return { ...prev, arenaTeamUids: [...prev.arenaTeamUids.slice(1), uid] };
      }
      return { ...prev, arenaTeamUids: [...prev.arenaTeamUids, uid] };
    });
  }, []);

  const recordBattleResult = useCallback(
    (won: boolean, opponent: ArenaOpponent, participatingUids: string[]) => {
      setState((prev) => {
        if (!won) {
          const consFossils = Math.round(opponent.rewardFossils * 0.2);
          return {
            ...prev,
            fossils: prev.fossils + consFossils,
            arenaStreak: 0,
          };
        }
        const res = applyXp(prev, opponent.rewardXp);
        return {
          ...prev,
          fossils: prev.fossils + opponent.rewardFossils,
          coins: prev.coins + opponent.rewardCoins,
          cash: prev.cash + opponent.rewardCash + (res.leveledUp ? 2 : 0),
          level: res.level,
          xp: res.xp,
          nextLevelXp: res.nextLevelXp,
          arenaStreak: prev.arenaStreak + 1,
          totalWins: prev.totalWins + 1,
          dinos: prev.dinos.map((d) =>
            participatingUids.includes(d.uid) ? { ...d, wins: d.wins + 1 } : d
          ),
          missions: advanceMissionList(prev.missions, 'battle_win', 1),
        };
      });
      if (won) {
        sound.playLevelUp();
        confetti({ particleCount: 110, spread: 80, origin: { y: 0.5 } });
      }
    },
    []
  );

  const visitNeighbor = useCallback(
    (neighborId: string) => {
      const n = state.neighbors.find((x) => x.id === neighborId);
      if (!n || n.visitedToday) return;
      setState((prev) => ({
        ...prev,
        coins: prev.coins + n.bonusCoins,
        crops: prev.crops + n.bonusFood,
        meat: prev.meat + n.bonusFood,
        neighbors: prev.neighbors.map((x) => (x.id === neighborId ? { ...x, visitedToday: true } : x)),
      }));
      sound.playCoin();
      pushToast(`Visitou ${n.name}! +${n.bonusCoins} ouro e +${n.bonusFood} comida`, 'reward');
    },
    [pushToast, state.neighbors]
  );

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const resetGame = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(makeInitialState());
    pushToast('Parque reiniciado!', 'info');
  }, [pushToast]);

  const sellDino = useCallback(
    (uid: string) => {
      if (state.dinos.length <= 1) {
        pushToast('Você precisa manter pelo menos 1 dinossauro no parque.', 'warning');
        return;
      }
      const dino = state.dinos.find((d) => d.uid === uid);
      if (!dino) return;
      const sp = DINO_SPECIES[dino.speciesId];
      const refund = Math.round(sp.priceCoins * 0.6 + dino.level * 120);
      setState((prev) => ({
        ...prev,
        coins: prev.coins + refund,
        dinos: prev.dinos.filter((d) => d.uid !== uid),
        arenaTeamUids: prev.arenaTeamUids.filter((id) => id !== uid),
      }));
      sound.playCoin();
      pushToast(`${sp.name} transferido por +${refund} moedas.`, 'info');
    },
    [pushToast, state.dinos]
  );

  return {
    state,
    nowMs,
    toasts,
    pushToast,
    isTileOccupied,
    collectDinoCoins,
    collectStructureCoins,
    feedDino,
    evolveInstant,
    placeDino,
    placeStructure,
    clearObstacle,
    startHarbor,
    collectHarbor,
    upgradeHarbor,
    instantFinishHarbor,
    claimMission,
    toggleArenaTeamDino,
    recordBattleResult,
    visitNeighbor,
    toggleSound,
    resetGame,
    sellDino,
    hatchEgg,
  };
}
