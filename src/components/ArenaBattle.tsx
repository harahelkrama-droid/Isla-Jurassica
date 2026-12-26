import React, { useEffect, useRef, useState } from 'react';
import {
  CLASS_LABELS,
  DINO_SPECIES,
  getClassAdvantage,
  getDinoStats,
} from '../data/gameData';
import { ArenaOpponent, BattleMoveType, CombatDino, GameState } from '../types/game';
import { CashIcon, DinoArtwork, FossilIcon } from './DinoArtwork';
import { sound } from '../services/sound';
import { Award, RotateCcw, Shield, Zap } from 'lucide-react';

interface ArenaBattleProps {
  state: GameState;
  opponent: ArenaOpponent;
  onFinish: (won: boolean, participatingUids: string[]) => void;
  onRematch: () => void;
  onExit: () => void;
}

interface FloatingText {
  id: string;
  side: 'player' | 'enemy';
  text: string;
  sub?: string;
  color: string;
}

const SPECIAL_COST = 5;

function buildCombatDino(
  uid: string,
  speciesId: CombatDino['speciesId'],
  level: number,
  stars: number
): CombatDino {
  const sp = DINO_SPECIES[speciesId];
  const st = getDinoStats(speciesId, level, stars);
  return {
    uid,
    speciesId,
    name: sp.name,
    level,
    stars,
    dinoClass: sp.dinoClass,
    hp: st.maxHp,
    maxHp: st.maxHp,
    atkMin: st.atkMin,
    atkMax: st.atkMax,
    ferocity: st.ferocity,
    specialName: sp.specialName,
  };
}

export const ArenaBattle: React.FC<ArenaBattleProps> = ({
  state,
  opponent,
  onFinish,
  onRematch,
  onExit,
}) => {
  const [playerTeam, setPlayerTeam] = useState<CombatDino[]>(() => {
    const picked = state.arenaTeamUids
      .map((uid) => state.dinos.find((d) => d.uid === uid))
      .filter((d): d is NonNullable<typeof d> => Boolean(d));
    const list = picked.length > 0 ? picked : [state.dinos[0]];
    return list.map((d) => buildCombatDino(d.uid, d.speciesId, d.level, d.stars));
  });

  const [enemyTeam, setEnemyTeam] = useState<CombatDino[]>(() =>
    opponent.team.map((m, idx) => buildCombatDino(`opp_${idx}`, m.speciesId, m.level, m.stars))
  );

  const [pIdx, setPIdx] = useState(0);
  const [eIdx, setEIdx] = useState(0);
  const [energy, setEnergy] = useState(2); // starts with 2 charges so players reach special quickly!
  const [enemyEnergy, setEnemyEnergy] = useState(1);
  const [turn, setTurn] = useState<'player' | 'enemy' | 'animating'>('player');
  const [statusText, setStatusText] = useState('Seu turno! Escolha um ataque.');
  const [animState, setAnimState] = useState<{
    pLunge: boolean;
    eLunge: boolean;
    pHit: boolean;
    eHit: boolean;
    shake: boolean;
    flash: boolean;
  }>({ pLunge: false, eLunge: false, pHit: false, eHit: false, shake: false, flash: false });
  const [floats, setFloats] = useState<FloatingText[]>([]);
  const [outcome, setOutcome] = useState<'win' | 'lose' | null>(null);
  const reportedRef = useRef(false);

  const activePlayer = playerTeam[pIdx];
  const activeEnemy = enemyTeam[eIdx];

  const pushFloat = (side: 'player' | 'enemy', text: string, color: string, sub?: string) => {
    const id = `${Date.now()}_${Math.random()}`;
    setFloats((prev) => [...prev, { id, side, text, color, sub }]);
    window.setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== id));
    }, 1100);
  };

  // Cleanup victory callback once
  useEffect(() => {
    if (outcome && !reportedRef.current) {
      reportedRef.current = true;
      onFinish(
        outcome === 'win',
        playerTeam.map((d) => d.uid)
      );
    }
  }, [onFinish, outcome, playerTeam]);

  const computeDamage = (attacker: CombatDino, defender: CombatDino, move: BattleMoveType) => {
    const base = attacker.atkMin + Math.random() * (attacker.atkMax - attacker.atkMin);
    const adv = getClassAdvantage(attacker.dinoClass, defender.dinoClass);
    let moveMult = 1.0;
    let isCrit = Math.random() < 0.14;
    if (move === 'charge') moveMult = 0.92;
    if (move === 'bite') moveMult = 1.12;
    if (move === 'swipe') {
      moveMult = 1.05;
      isCrit = Math.random() < 0.3;
    }
    if (move === 'special') {
      moveMult = 1.9;
      isCrit = true;
    }
    const dmg = Math.max(8, Math.round(base * moveMult * adv * (isCrit ? 1.32 : 1)));
    return { dmg, adv, isCrit };
  };

  const executePlayerMove = (move: BattleMoveType) => {
    if (turn !== 'player' || outcome || !activePlayer || !activeEnemy) return;
    if (move === 'special' && energy < SPECIAL_COST) return;

    setTurn('animating');
    const isSpecial = move === 'special';
    if (isSpecial) {
      sound.playSpecial();
      setEnergy(0);
    } else {
      sound.playRoar(0.95);
      setEnergy((e) => Math.min(SPECIAL_COST, e + 1));
    }

    const moveLabel =
      move === 'charge'
        ? 'Investida'
        : move === 'bite'
        ? 'Mordida'
        : move === 'swipe'
        ? 'Golpe'
        : activePlayer.specialName;

    setStatusText(`${activePlayer.name} usa ${moveLabel}!`);
    setAnimState((s) => ({ ...s, pLunge: true, flash: isSpecial }));

    window.setTimeout(() => {
      const { dmg, adv, isCrit } = computeDamage(activePlayer, activeEnemy, move);
      sound.playHit(isSpecial || isCrit);
      setAnimState((s) => ({ ...s, eHit: true, shake: isSpecial || isCrit }));
      pushFloat(
        'enemy',
        `-${dmg}`,
        isSpecial ? '#fb923c' : isCrit ? '#fde047' : '#ffffff',
        isSpecial ? 'ESPECIAL!' : adv > 1 ? 'VANTAGEM!' : isCrit ? 'CRÍTICO!' : undefined
      );

      let enemyKo = false;
      let nextEnemyHp = Math.max(0, activeEnemy.hp - dmg);
      if (nextEnemyHp <= 0) enemyKo = true;

      setEnemyTeam((prev) =>
        prev.map((d, i) => (i === eIdx ? { ...d, hp: nextEnemyHp } : d))
      );

      window.setTimeout(() => {
        setAnimState({ pLunge: false, eLunge: false, pHit: false, eHit: false, shake: false, flash: false });

        if (enemyKo) {
          const nextAlive = enemyTeam.findIndex((d, i) => i > eIdx && d.hp > 0);
          if (nextAlive === -1) {
            setStatusText('VITÓRIA! Todos os adversários foram derrotados!');
            setOutcome('win');
            return;
          }
          setEIdx(nextAlive);
          setStatusText(`${activeEnemy.name} caiu! ${enemyTeam[nextAlive].name} entra na arena!`);
          window.setTimeout(() => setTurn('player'), 650);
          return;
        }

        // Enemy turn automatically after brief pause
        setTurn('enemy');
      }, 460);
    }, 240);
  };

  // Automatic enemy turn handler
  useEffect(() => {
    if (turn !== 'enemy' || outcome) return;
    const timer = window.setTimeout(() => {
      if (!activeEnemy || !activePlayer) return;
      const useSpecial = enemyEnergy >= SPECIAL_COST;
      const chosenMove: BattleMoveType = useSpecial
        ? 'special'
        : (['charge', 'bite', 'swipe'][Math.floor(Math.random() * 3)] as BattleMoveType);

      if (useSpecial) {
        sound.playSpecial();
        setEnemyEnergy(0);
      } else {
        sound.playRoar(1.08);
        setEnemyEnergy((e) => Math.min(SPECIAL_COST, e + 1));
      }

      setStatusText(`${activeEnemy.name} contra-ataca!`);
      setAnimState((s) => ({ ...s, eLunge: true, flash: useSpecial }));

      window.setTimeout(() => {
        const { dmg, adv, isCrit } = computeDamage(activeEnemy, activePlayer, chosenMove);
        sound.playHit(useSpecial || isCrit);
        setAnimState((s) => ({ ...s, pHit: true, shake: useSpecial || isCrit }));
        pushFloat(
          'player',
          `-${dmg}`,
          useSpecial ? '#f87171' : '#fca5a5',
          useSpecial ? 'ESPECIAL!' : adv > 1 ? 'VANTAGEM!' : isCrit ? 'CRÍTICO!' : undefined
        );

        const nextHp = Math.max(0, activePlayer.hp - dmg);
        const playerKo = nextHp <= 0;

        setPlayerTeam((prev) =>
          prev.map((d, i) => (i === pIdx ? { ...d, hp: nextHp } : d))
        );

        window.setTimeout(() => {
          setAnimState({ pLunge: false, eLunge: false, pHit: false, eHit: false, shake: false, flash: false });

          if (playerKo) {
            const nextAlive = playerTeam.findIndex((d, i) => i !== pIdx && d.hp > 0);
            if (nextAlive === -1) {
              setStatusText('DERROTA! Melhore seus dinossauros no parque e tente novamente.');
              setOutcome('lose');
              return;
            }
            setPIdx(nextAlive);
            setStatusText(`${activePlayer.name} recuou! ${playerTeam[nextAlive].name} assume a luta!`);
          } else {
            setStatusText('Seu turno! Escolha um ataque.');
          }
          setTurn('player');
        }, 460);
      }, 240);
    }, 620);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, outcome]);

  const handleSwap = (idx: number) => {
    if (turn !== 'player' || idx === pIdx || playerTeam[idx].hp <= 0 || outcome) return;
    sound.playClick();
    setPIdx(idx);
    setStatusText(`${playerTeam[idx].name} entrou na arena!`);
  };

  if (!activePlayer || !activeEnemy) return null;

  const pHpPct = Math.max(0, Math.round((activePlayer.hp / activePlayer.maxHp) * 100));
  const eHpPct = Math.max(0, Math.round((activeEnemy.hp / activeEnemy.maxHp) * 100));
  const advAgainstEnemy = getClassAdvantage(activePlayer.dinoClass, activeEnemy.dinoClass);
  const specialReady = energy >= SPECIAL_COST;

  return (
    <div
      className={`relative w-full h-full overflow-hidden flex flex-col justify-between ${
        animState.shake ? 'animate-arena-shake' : ''
      }`}
    >
      {/* Epic Reinforced Containment Stadium Backdrop matching screenshot 4 */}
      <svg
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient id="skyArena" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e649f" />
            <stop offset="55%" stopColor="#65a8db" />
            <stop offset="100%" stopColor="#cfe8f7" />
          </linearGradient>
          <linearGradient id="sandGround" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b09c64" />
            <stop offset="45%" stopColor="#9c894f" />
            <stop offset="100%" stopColor="#706136" />
          </linearGradient>
          <linearGradient id="steelWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#858c94" />
            <stop offset="50%" stopColor="#4f555c" />
            <stop offset="100%" stopColor="#2c3036" />
          </linearGradient>
        </defs>

        {/* Blue Sky */}
        <rect width="1280" height="440" fill="url(#skyArena)" />
        {/* Soft clouds */}
        <ellipse cx="260" cy="110" rx="140" ry="26" fill="rgba(255,255,255,0.45)" />
        <ellipse cx="960" cy="88" rx="165" ry="28" fill="rgba(255,255,255,0.4)" />

        {/* Distant jungle canopy peeking behind the containment walls */}
        <path d="M0,250 Q120,210 240,250 Q380,200 520,250 Q640,200 780,250 Q940,200 1120,248 L1280,260 L1280,360 L0,360 Z" fill="#2c5914" />

        {/* Massive Curved Reinforced Steel Stadium Walls */}
        <polygon points="0,120 340,175 340,465 0,480" fill="url(#steelWall)" stroke="#18181b" strokeWidth="3" />
        <polygon points="340,175 940,175 940,465 340,465" fill="#636a73" stroke="#18181b" strokeWidth="3" />
        <polygon points="940,175 1280,120 1280,480 940,465" fill="url(#steelWall)" stroke="#18181b" strokeWidth="3" />

        {/* Vertical containment fence struts */}
        {Array.from({ length: 19 }, (_, i) => (
          <line
            key={i}
            x1={70 + i * 64}
            y1={i < 5 ? 120 + i * 10 : i > 13 ? 175 - (i - 13) * 10 : 108}
            x2={70 + i * 64}
            y2={285}
            stroke="#27272a"
            strokeWidth={i % 3 === 0 ? 7 : 3}
          />
        ))}
        {/* Horizontal electric barrier wires */}
        {[148, 174, 200, 226].map((y) => (
          <line key={y} x1="0" y1={y} x2="1280" y2={y} stroke="rgba(226,232,240,0.45)" strokeWidth="2" />
        ))}

        {/* Observation Glass Galleries */}
        <rect x="370" y="295" width="165" height="92" fill="rgba(165,243,252,0.32)" stroke="#1f2937" strokeWidth="5" />
        <rect x="745" y="295" width="165" height="92" fill="rgba(165,243,252,0.32)" stroke="#1f2937" strokeWidth="5" />
        <rect x="115" y="295" width="190" height="95" fill="rgba(165,243,252,0.28)" stroke="#1f2937" strokeWidth="5" />
        <rect x="975" y="295" width="190" height="95" fill="rgba(165,243,252,0.28)" stroke="#1f2937" strokeWidth="5" />

        {/* Stadium Floodlights */}
        {[210, 440, 640, 840, 1070].map((fx) => (
          <g key={fx} transform={`translate(${fx}, 268)`}>
            <circle cx="0" cy="0" r="14" fill="#fef9c3" opacity="0.88" />
            <circle cx="0" cy="0" r="24" fill="#fef9c3" opacity="0.18" />
          </g>
        ))}

        {/* Center Red/White Striped Blast Gate (iconic detail from screenshot 4!) */}
        <g transform="translate(565, 315)">
          <rect x="0" y="0" width="150" height="150" fill="#52525b" stroke="#18181b" strokeWidth="4" />
          {/* Striped side hazard pillars */}
          <rect x="0" y="0" width="18" height="150" fill="#dc2626" />
          <rect x="132" y="0" width="18" height="150" fill="#dc2626" />
          {[0, 30, 60, 90, 120].map((sy) => (
            <React.Fragment key={sy}>
              <polygon points={`0,${sy} 18,${sy + 14} 18,${sy + 26} 0,${sy + 12}`} fill="#f8fafc" />
              <polygon points={`132,${sy} 150,${sy + 14} 150,${sy + 26} 132,${sy + 12}`} fill="#f8fafc" />
            </React.Fragment>
          ))}
          {/* Diagonal steel crossbars */}
          <line x1="22" y1="8" x2="128" y2="142" stroke="#27272a" strokeWidth="9" />
          <line x1="128" y1="8" x2="22" y2="142" stroke="#27272a" strokeWidth="9" />
          <line x1="18" y1="75" x2="132" y2="75" stroke="#27272a" strokeWidth="8" />
        </g>

        {/* Sandy Ground Floor */}
        <rect y="465" width="1280" height="255" fill="url(#sandGround)" />
        {/* Grass tufts along arena edge */}
        <path d="M0,468 Q180,455 360,468 Q540,452 720,468 Q940,454 1280,468 L1280,480 L0,480 Z" fill="#4d7c0f" opacity="0.7" />
        {/* Soft perspective floor rings */}
        <ellipse cx="320" cy="590" rx="185" ry="34" fill="rgba(0,0,0,0.22)" />
        <ellipse cx="960" cy="555" rx="145" ry="26" fill="rgba(0,0,0,0.2)" />
      </svg>

      {/* Special attack flash */}
      {animState.flash && (
        <div className="pointer-events-none fixed inset-0 z-20 bg-amber-300/35 transition-opacity" />
      )}

      {/* === TOP COMBAT HUD matching screenshot 4 (HP Left | Fossils + Cash Center | HP Right) === */}
      <div className="relative z-20 px-2 pt-2 md:px-5 md:pt-3 max-w-[1440px] w-full mx-auto">
        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2 md:gap-4">
          {/* Player HP Plate */}
          <div className="steel-plate px-2.5 py-1.5 md:px-3.5 md:py-2 max-w-[340px]">
            <div className="flex items-center justify-between gap-1 text-xs md:text-sm font-display font-bold mb-1">
              <span className="text-white truncate text-outline">
                {activePlayer.name} · Nv.{activePlayer.level}
              </span>
              <span className="text-lime-300 tabular-nums shrink-0">
                {activePlayer.hp}/{activePlayer.maxHp}
              </span>
            </div>
            <div className="steel-well h-3.5 md:h-4 rounded-sm overflow-hidden p-[2px]">
              <div
                className={`h-full transition-all duration-300 ${
                  pHpPct > 50 ? 'bg-gradient-to-r from-lime-500 to-green-400' : pHpPct > 25 ? 'bg-amber-400' : 'bg-red-500'
                }`}
                style={{ width: `${pHpPct}%` }}
              />
            </div>
            {/* Team Reserve Switch Pips */}
            <div className="flex items-center gap-1.5 mt-1.5">
              {playerTeam.map((m, i) => (
                <button
                  key={m.uid}
                  type="button"
                  disabled={m.hp <= 0 || turn !== 'player'}
                  onClick={() => handleSwap(i)}
                  className={`px-2 py-0.5 text-[10px] font-display font-bold rounded border cursor-pointer transition-all ${
                    i === pIdx
                      ? 'bg-amber-400 text-zinc-950 border-white'
                      : m.hp > 0
                      ? 'bg-zinc-800 text-zinc-200 border-zinc-500 hover:bg-zinc-700'
                      : 'bg-zinc-950 text-zinc-600 border-zinc-800 line-through cursor-not-allowed'
                  }`}
                  title={m.hp > 0 ? `Trocar para ${m.name}` : 'Nocauteado'}
                >
                  {m.name.slice(0, 6)}
                </button>
              ))}
            </div>
          </div>

          {/* Center Fossil & Cash Plates */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="steel-plate-sm flex items-center gap-1.5 px-3 py-1">
              <FossilIcon className="w-5 h-5" />
              <span className="steel-well px-2 py-0.5 font-display font-bold text-sm text-white tabular-nums">
                {state.fossils.toLocaleString('pt-BR')}
              </span>
            </div>
            <div className="steel-plate-sm flex items-center gap-1.5 px-3 py-1">
              <CashIcon className="w-5 h-5" />
              <span className="steel-well px-2 py-0.5 font-display font-bold text-sm text-white tabular-nums">
                {state.cash.toLocaleString('pt-BR')}
              </span>
            </div>
          </div>

          {/* Enemy HP Plate */}
          <div className="steel-plate px-2.5 py-1.5 md:px-3.5 md:py-2 max-w-[340px] ml-auto w-full">
            <div className="flex items-center justify-between gap-1 text-xs md:text-sm font-display font-bold mb-1">
              <span className="text-red-300 tabular-nums shrink-0">
                {activeEnemy.hp}/{activeEnemy.maxHp}
              </span>
              <span className="text-white truncate text-outline">
                {activeEnemy.name} · Nv.{activeEnemy.level}
              </span>
            </div>
            <div className="steel-well h-3.5 md:h-4 rounded-sm overflow-hidden p-[2px]">
              <div
                className="h-full ml-auto bg-gradient-to-l from-red-600 to-orange-500 transition-all duration-300"
                style={{ width: `${eHpPct}%` }}
              />
            </div>
            <div className="flex items-center justify-end gap-1 mt-1.5 text-[10px] font-display text-zinc-200">
              <span>{opponent.name} ·</span>
              {enemyTeam.map((m, i) => (
                <span
                  key={m.uid}
                  className={`w-3 h-3 rounded-full border border-black ${
                    m.hp > 0 ? (i === eIdx ? 'bg-red-500' : 'bg-amber-400') : 'bg-zinc-700'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Turn / Status line */}
        <div className="mt-2 flex items-center justify-center">
          <div className="bg-black/60 backdrop-blur-sm border border-white/15 px-4 py-1 rounded text-xs md:text-sm font-display font-semibold tracking-wide text-amber-200 flex items-center gap-2">
            <span>{statusText}</span>
            {advAgainstEnemy > 1 && (
              <span className="text-lime-300">· Vantagem de classe (+25%)</span>
            )}
            {advAgainstEnemy < 1 && (
              <span className="text-red-300">· Desvantagem (-20%)</span>
            )}
          </div>
        </div>
      </div>

      {/* === CENTER COMBAT STAGE (Large Left Player vs Right Enemy) === */}
      <div className="relative z-10 flex-1 max-w-[1280px] w-full mx-auto flex items-end justify-between px-4 sm:px-10 md:px-20 pb-6 md:pb-10">
        {/* Player Dinosaur (foreground left) */}
        <div className="relative flex flex-col items-center">
          {floats
            .filter((f) => f.side === 'player')
            .map((f) => (
              <div key={f.id} className="animate-float-damage absolute -top-12 left-1/2 -translate-x-1/2 pointer-events-none z-30 text-center">
                <div className="font-display font-bold text-3xl md:text-5xl text-outline" style={{ color: f.color }}>
                  {f.text}
                </div>
                {f.sub && <div className="font-display font-bold text-xs md:text-sm text-white text-outline">{f.sub}</div>}
              </div>
            ))}
          <div
            className={`${animState.pLunge ? 'animate-lunge-right' : ''} ${
              animState.pHit ? 'animate-hit-left' : ''
            } ${!animState.pLunge && !animState.pHit ? 'animate-dino-breathe' : ''}`}
          >
            <DinoArtwork
              speciesId={activePlayer.speciesId}
              stars={activePlayer.stars}
              className="w-44 h-36 sm:w-64 sm:h-52 md:w-[340px] md:h-[260px]"
            />
          </div>
          <span className="mt-1 text-[11px] font-display text-white/90 text-outline">
            {CLASS_LABELS[activePlayer.dinoClass]} · Energia {energy}/{SPECIAL_COST}
          </span>
        </div>

        {/* Enemy Dinosaur (midground right facing left) */}
        <div className="relative flex flex-col items-center mb-6 md:mb-10">
          {floats
            .filter((f) => f.side === 'enemy')
            .map((f) => (
              <div key={f.id} className="animate-float-damage absolute -top-12 left-1/2 -translate-x-1/2 pointer-events-none z-30 text-center">
                <div className="font-display font-bold text-3xl md:text-5xl text-outline" style={{ color: f.color }}>
                  {f.text}
                </div>
                {f.sub && <div className="font-display font-bold text-xs md:text-sm text-amber-200 text-outline">{f.sub}</div>}
              </div>
            ))}
          <div
            className={`${animState.eLunge ? 'animate-lunge-left' : ''} ${
              animState.eHit ? 'animate-hit-right' : ''
            } ${!animState.eLunge && !animState.eHit ? 'animate-dino-breathe' : ''}`}
          >
            <DinoArtwork
              speciesId={activeEnemy.speciesId}
              stars={activeEnemy.stars}
              flip
              className="w-36 h-28 sm:w-52 sm:h-40 md:w-[270px] md:h-[210px]"
            />
          </div>
          <span className="mt-1 text-[11px] font-display text-white/90 text-outline">
            {CLASS_LABELS[activeEnemy.dinoClass]}
          </span>
        </div>
      </div>

      {/* === BOTTOM 4 CHAMFERED STEEL ATTACK BUTTONS matching screenshot 4 === */}
      <div className="relative z-20 pb-3 px-2 md:pb-5 flex flex-col items-center gap-2">
        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4 w-full max-w-[600px]">
          <button
            type="button"
            disabled={turn !== 'player' || Boolean(outcome)}
            onClick={() => executePlayerMove('charge')}
            className={`steel-btn p-1.5 cursor-pointer ${turn !== 'player' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="steel-btn-inner py-2 px-1 flex flex-col items-center justify-center gap-1 min-h-[68px] md:min-h-[82px]">
              <Shield className="w-7 h-7 md:w-8 md:h-8 text-zinc-200" />
              <span className="font-display font-bold text-xs md:text-sm text-white tracking-wide">
                Investida
              </span>
            </div>
          </button>

          <button
            type="button"
            disabled={turn !== 'player' || Boolean(outcome)}
            onClick={() => executePlayerMove('bite')}
            className={`steel-btn p-1.5 cursor-pointer ${turn !== 'player' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="steel-btn-inner py-2 px-1 flex flex-col items-center justify-center gap-1 min-h-[68px] md:min-h-[82px]">
              <svg viewBox="0 0 40 30" className="w-8 h-6 md:w-9 md:h-7">
                <path d="M4,4 L10,13 L15,4 L20,14 L25,4 L30,13 L36,4" fill="#f4f4f5" />
                <path d="M4,26 L10,17 L15,26 L20,16 L25,26 L30,17 L36,26" fill="#f4f4f5" />
              </svg>
              <span className="font-display font-bold text-xs md:text-sm text-white tracking-wide">
                Mordida
              </span>
            </div>
          </button>

          <button
            type="button"
            disabled={turn !== 'player' || Boolean(outcome)}
            onClick={() => executePlayerMove('swipe')}
            className={`steel-btn p-1.5 cursor-pointer ${turn !== 'player' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="steel-btn-inner py-2 px-1 flex flex-col items-center justify-center gap-1 min-h-[68px] md:min-h-[82px]">
              <svg viewBox="0 0 40 30" className="w-8 h-6 md:w-9 md:h-7">
                <path d="M6,24 Q20,18 32,6 M8,28 Q24,22 36,12 M4,16 Q16,12 24,4" stroke="#f4f4f5" strokeWidth="3.2" strokeLinecap="round" fill="none" />
              </svg>
              <span className="font-display font-bold text-xs md:text-sm text-white tracking-wide">
                Golpe
              </span>
            </div>
          </button>

          <button
            type="button"
            disabled={turn !== 'player' || !specialReady || Boolean(outcome)}
            onClick={() => executePlayerMove('special')}
            className={`${specialReady ? 'steel-btn-red' : 'steel-btn opacity-65'} p-1.5 cursor-pointer relative ${
              turn !== 'player' || !specialReady ? 'cursor-not-allowed' : ''
            }`}
          >
            <span className="absolute -top-2.5 right-1 bg-black/85 border border-amber-400 text-amber-300 font-display font-bold text-[10px] px-1.5 rounded-sm tabular-nums">
              {energy}/{SPECIAL_COST}
            </span>
            <div className={`${specialReady ? 'bg-gradient-to-b from-orange-500 to-red-800 border border-yellow-200/70' : 'steel-btn-inner'} py-2 px-1 flex flex-col items-center justify-center gap-1 min-h-[68px] md:min-h-[82px] rounded-sm`}>
              <div className="flex -space-x-2">
                <Zap className={`w-6 h-6 md:w-7 md:h-7 ${specialReady ? 'text-yellow-100 fill-yellow-200' : 'text-zinc-400'}`} />
                <Zap className={`w-6 h-6 md:w-7 md:h-7 ${specialReady ? 'text-white fill-white' : 'text-zinc-400'}`} />
                <Zap className={`w-6 h-6 md:w-7 md:h-7 ${specialReady ? 'text-yellow-100 fill-yellow-200' : 'text-zinc-400'}`} />
              </div>
              <span className="font-display font-bold text-xs md:text-sm text-white uppercase tracking-wide text-outline">
                Especial
              </span>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="text-xs font-display text-zinc-200 hover:text-white underline cursor-pointer"
        >
          Abandonar Arena
        </button>
      </div>

      {/* Victory / Defeat Result Plate */}
      {outcome && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="steel-plate p-5 md:p-6 max-w-[420px] w-full text-center">
            <div className="flex justify-center mb-2">
              <Award className={`w-14 h-14 ${outcome === 'win' ? 'text-amber-300' : 'text-zinc-400'}`} />
            </div>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-outline text-white uppercase tracking-wide">
              {outcome === 'win' ? 'Vitória na Arena!' : 'Derrota'}
            </h2>
            <p className="text-sm text-zinc-200 mt-1 mb-4">
              {outcome === 'win'
                ? `Você derrotou a equipe de ${opponent.name}!`
                : `${opponent.name} venceu desta vez. Alimente e evolua seus dinos!`}
            </p>

            <div className="steel-well p-3 rounded mb-4 grid grid-cols-2 gap-2 text-sm font-display font-bold tabular-nums">
              <div className="text-amber-200">
                +{outcome === 'win' ? opponent.rewardFossils : Math.round(opponent.rewardFossils * 0.2)} Fósseis
              </div>
              <div className="text-yellow-300">
                +{outcome === 'win' ? opponent.rewardCoins : 0} Ouro
              </div>
              <div className="text-emerald-300">
                +{outcome === 'win' ? opponent.rewardCash : 0} Notas
              </div>
              <div className="text-sky-300">
                +{outcome === 'win' ? opponent.rewardXp : 0} XP
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onRematch}
                className="steel-btn-orange py-2.5 font-display font-bold uppercase text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Revanche</span>
              </button>
              <button
                type="button"
                onClick={onExit}
                className="steel-btn-green py-2.5 font-display font-bold uppercase text-white cursor-pointer"
              >
                Voltar ao Parque
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
