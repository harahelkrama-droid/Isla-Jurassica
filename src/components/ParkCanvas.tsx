import React, { useMemo, useRef, useState } from 'react';
import {
  DINO_SPECIES,
  GRID_SIZE,
  STRUCTURE_MAP,
  getDinoStats,
} from '../data/gameData';
import { getAdjacencyBonus } from '../hooks/useGameState';
import { GameState, OwnedDino, PlacedStructure, PlacementMode } from '../types/game';
import { CoinsIcon, DinoArtwork, DinoEggArtwork, LeafIcon, MeatIcon } from './DinoArtwork';
import { Axe, Coins, Star, Sparkles, X } from 'lucide-react';
import { sound } from '../services/sound';

const TILE_W = 104;
const TILE_H = 54;
const ISO_ORIGIN_X = 620;
const ISO_ORIGIN_Y = 210;

function gridToScreen(gx: number, gy: number) {
  return {
    sx: ISO_ORIGIN_X + (gx - gy) * (TILE_W / 2),
    sy: ISO_ORIGIN_Y + (gx + gy) * (TILE_H / 2),
  };
}

interface ParkCanvasProps {
  state: GameState;
  nowMs: number;
  selectedEntity: { kind: 'dino' | 'structure' | 'obstacle'; uid: string } | null;
  onSelectEntity: (sel: { kind: 'dino' | 'structure' | 'obstacle'; uid: string } | null) => void;
  placementMode: PlacementMode | null;
  onCancelPlacement: () => void;
  onPlaceAt: (x: number, y: number) => void;
  onCollectDino: (uid: string) => void;
  onCollectStructure: (uid: string) => void;
  onFeedDino: (uid: string) => void;
  onEvolveDino: (uid: string) => void;
  onClearObstacle: (uid: string) => void;
  onSellDino: (uid: string) => void;
  onHatchEgg: (uid: string) => void;
}

export const ParkCanvas: React.FC<ParkCanvasProps> = ({
  state,
  nowMs,
  selectedEntity,
  onSelectEntity,
  placementMode,
  onCancelPlacement,
  onPlaceAt,
  onCollectDino,
  onCollectStructure,
  onFeedDino,
  onEvolveDino,
  onClearObstacle,
  onSellDino,
  onHatchEgg,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.0);
  const [hoverTile, setHoverTile] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ active: boolean; moved: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not start drag if clicking a button overlay
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      dragRef.current.moved = true;
    }
    setPan({
      x: Math.max(-420, Math.min(420, dragRef.current.origX + dx)),
      y: Math.max(-280, Math.min(280, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.09 : 0.09;
    setZoom((z) => Math.max(0.65, Math.min(1.55, Number((z + delta).toFixed(2)))));
  };

  // Perimeter dense jungle trees around the 10x10 clearing (matching screenshot 1!)
  const perimeterTrees = useMemo(() => {
    const list: { key: string; x: number; y: number; scale: number; shade: string; type: 'canopy' | 'palm' | 'fern' }[] = [];
    for (let i = -2; i <= GRID_SIZE + 1; i++) {
      for (let j = -2; j <= GRID_SIZE + 1; j++) {
        const inside = i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE;
        if (inside) continue;
        // leave bottom-left opening for the iconic entrance gate
        if (j >= GRID_SIZE - 1 && i >= 3 && i <= 5) continue;
        const hash = Math.abs((i * 73 + j * 139) % 17);
        const type = hash % 5 === 0 ? 'palm' : hash % 3 === 0 ? 'fern' : 'canopy';
        const shades = ['#1e4d12', '#2b6116', '#336b19', '#214710', '#3d701a'];
        list.push({
          key: `pt_${i}_${j}`,
          x: i,
          y: j,
          scale: 0.88 + (hash % 4) * 0.1,
          shade: shades[hash % shades.length],
          type,
        });
      }
    }
    return list.sort((a, b) => a.x + a.y - (b.x + b.y));
  }, []);

  // All playable objects sorted back-to-front by isometric depth (x + y)
  const sortedEntities = useMemo(() => {
    type Item =
      | { depth: number; kind: 'dino'; data: OwnedDino }
      | { depth: number; kind: 'structure'; data: PlacedStructure }
      | { depth: number; kind: 'obstacle'; data: (typeof state.obstacles)[number] };
    const items: Item[] = [
      ...state.dinos.map((d) => ({ depth: d.x + d.y + 0.35, kind: 'dino' as const, data: d })),
      ...state.structures.map((s) => {
        const def = STRUCTURE_MAP[s.defId];
        return { depth: s.x + s.y + (def?.kind === 'road' ? -0.45 : 0.2), kind: 'structure' as const, data: s };
      }),
      ...state.obstacles.map((o) => ({ depth: o.x + o.y + 0.15, kind: 'obstacle' as const, data: o })),
    ];
    return items.sort((a, b) => a.depth - b.depth);
  }, [state.dinos, state.structures, state.obstacles]);

  // Selected object details for contextual card
  const selectedDino = selectedEntity?.kind === 'dino' ? state.dinos.find((d) => d.uid === selectedEntity.uid) : undefined;
  const selectedObstacle =
    selectedEntity?.kind === 'obstacle' ? state.obstacles.find((o) => o.uid === selectedEntity.uid) : undefined;
  const selectedStructure =
    selectedEntity?.kind === 'structure' ? state.structures.find((s) => s.uid === selectedEntity.uid) : undefined;

  const isTileBlocked = (x: number, y: number) =>
    state.dinos.some((d) => d.x === x && d.y === y) ||
    state.structures.some((s) => s.x === x && s.y === y) ||
    state.obstacles.some((o) => o.x === x && o.y === y);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
      className={`relative w-full h-full overflow-hidden touch-none ${
        placementMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 44%, #3d7517 0%, #244b0e 52%, #112608 88%, #0a1805 100%)',
      }}
    >
      {/* Subtle sunbeams over the jungle clearing */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 52% 48%, rgba(254, 240, 138, 0.16) 0%, rgba(163, 230, 53, 0.06) 45%, transparent 75%)',
        }}
      />

      {/* Interactive isometric SVG world */}
      <div
        className="w-full h-full flex items-center justify-center"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        <svg viewBox="0 0 1240 820" className="w-[1240px] max-w-none h-[820px] shrink-0 overflow-visible">
          <defs>
            <linearGradient id="grassBase" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#65a620" />
              <stop offset="50%" stopColor="#4f8b17" />
              <stop offset="100%" stopColor="#3c7011" />
            </linearGradient>
            <radialGradient id="dirtPatch" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#9c7231" stopOpacity="0.82" />
              <stop offset="55%" stopColor="#826122" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#588c1a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="auraGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="70%" stopColor="#67e8f9" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#67e8f9" stopOpacity="0" />
            </radialGradient>
            <filter id="glowSoft" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Back dense jungle border */}
          {perimeterTrees
            .filter((t) => t.x + t.y < GRID_SIZE - 1)
            .map((t) => {
              const { sx, sy } = gridToScreen(t.x, t.y);
              return <JungleTree key={t.key} x={sx} y={sy} scale={t.scale} shade={t.shade} type={t.type} />;
            })}

          {/* Main lush clearing base polygon */}
          <polygon
            points={`${gridToScreen(0, 0).sx},${gridToScreen(0, 0).sy - 28} ${gridToScreen(GRID_SIZE, 0).sx},${gridToScreen(GRID_SIZE, 0).sy - 28} ${gridToScreen(GRID_SIZE, GRID_SIZE).sx},${gridToScreen(GRID_SIZE, GRID_SIZE).sy - 28} ${gridToScreen(0, GRID_SIZE).sx},${gridToScreen(0, GRID_SIZE).sy - 28}`}
            fill="url(#grassBase)"
            stroke="#2a520c"
            strokeWidth="5"
          />

          {/* Warm organic dirt clearing patches */}
          <ellipse cx="620" cy="435" rx="185" ry="92" fill="url(#dirtPatch)" />
          <ellipse cx="485" cy="485" rx="95" ry="48" fill="url(#dirtPatch)" />
          <ellipse cx="755" cy="410" rx="85" ry="42" fill="url(#dirtPatch)" />

          {/* Interactive isometric 10x10 tiles */}
          {Array.from({ length: GRID_SIZE }, (_, gy) =>
            Array.from({ length: GRID_SIZE }, (_, gx) => {
              const { sx, sy } = gridToScreen(gx, gy);
              const pts = `${sx},${sy - TILE_H / 2} ${sx + TILE_W / 2},${sy} ${sx},${sy + TILE_H / 2} ${sx - TILE_W / 2},${sy}`;
              const blocked = isTileBlocked(gx, gy);
              const isHover = hoverTile?.x === gx && hoverTile?.y === gy;
              const tileShade = (gx + gy) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)';

              let fill = tileShade;
              let stroke = placementMode ? 'rgba(255,255,255,0.38)' : 'rgba(20,50,10,0.16)';
              let strokeWidth = placementMode ? 1.5 : 0.8;

              if (placementMode && isHover) {
                fill = blocked ? 'rgba(239,68,68,0.52)' : 'rgba(74,222,128,0.52)';
                stroke = blocked ? '#fca5a5' : '#bbf7d0';
                strokeWidth = 2.5;
              } else if (placementMode && !blocked) {
                fill = 'rgba(134,239,172,0.12)';
              }

              return (
                <polygon
                  key={`tile_${gx}_${gy}`}
                  points={pts}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  onMouseEnter={() => setHoverTile({ x: gx, y: gy })}
                  onClick={() => {
                    if (dragRef.current.moved) return;
                    if (placementMode) {
                      onPlaceAt(gx, gy);
                    } else {
                      onSelectEntity(null);
                    }
                  }}
                />
              );
            })
          )}

          {/* Sorted game entities: roads, obstacles, buildings, dinosaurs */}
          {sortedEntities.map((item) => {
            if (item.kind === 'structure') {
              const s = item.data;
              const def = STRUCTURE_MAP[s.defId];
              if (!def) return null;
              const { sx, sy } = gridToScreen(s.x, s.y);
              const ready = def.coinIncome > 0 && (nowMs - s.lastCollected) / 1000 >= def.intervalSec;
              const isSelected = selectedEntity?.kind === 'structure' && selectedEntity.uid === s.uid;
              return (
                <g
                  key={s.uid}
                  transform={`translate(${sx}, ${sy})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dragRef.current.moved || placementMode) return;
                    if (ready) {
                      onCollectStructure(s.uid);
                    } else {
                      sound.playClick();
                      onSelectEntity({ kind: 'structure', uid: s.uid });
                    }
                  }}
                >
                  {isSelected && (
                    <ellipse cx="0" cy="0" rx="52" ry="26" fill="none" stroke="#67e8f9" strokeWidth="3" filter="url(#glowSoft)" />
                  )}
                  <StructureSprite defId={s.defId} />
                  {ready && (
                    <g transform="translate(0, -68)" className="animate-float-bubble">
                      <circle cx="0" cy="0" r="18" fill="rgba(255,251,235,0.95)" stroke="#ca8a04" strokeWidth="2.5" />
                      <g transform="translate(-11, -11)">
                        <CoinsIcon className="w-[22px] h-[22px]" />
                      </g>
                    </g>
                  )}
                </g>
              );
            }

            if (item.kind === 'obstacle') {
              const o = item.data;
              const { sx, sy } = gridToScreen(o.x, o.y);
              const isSelected = selectedEntity?.kind === 'obstacle' && selectedEntity.uid === o.uid;
              return (
                <g
                  key={o.uid}
                  transform={`translate(${sx}, ${sy})`}
                  className="cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (dragRef.current.moved || placementMode) return;
                    sound.playClick();
                    onSelectEntity({ kind: 'obstacle', uid: o.uid });
                  }}
                >
                  {isSelected && (
                    <ellipse cx="0" cy="2" rx="46" ry="22" fill="none" stroke="#fde047" strokeWidth="3" />
                  )}
                  <ObstacleSprite variant={o.variant} />
                </g>
              );
            }

            // Dinosaur or Egg
            const d = item.data;
            const sp = DINO_SPECIES[d.speciesId];
            const { sx, sy } = gridToScreen(d.x, d.y);
            const ready = !d.isEgg && (nowMs - d.lastCollected) / 1000 >= sp.coinIntervalSec;
            const isSelected = selectedEntity?.kind === 'dino' && selectedEntity.uid === d.uid;
            const dinoScale = 0.78 + (d.stars - 1) * 0.1;

            return (
              <g
                key={d.uid}
                transform={`translate(${sx}, ${sy})`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved || placementMode) return;
                  if (d.isEgg) {
                    onHatchEgg(d.uid);
                    sound.playClick();
                  } else if (ready) {
                    onCollectDino(d.uid);
                  }
                  sound.playRoar(sp.diet === 'carnivoro' ? 0.92 : 1.15);
                  onSelectEntity({ kind: 'dino', uid: d.uid });
                }}
              >
                {/* Lush habitat dirt ring */}
                <ellipse cx="0" cy="4" rx="46" ry="23" fill="rgba(120,86,38,0.42)" stroke="rgba(42,74,18,0.4)" strokeWidth="1.5" />

                {/* Selection Ring */}
                {isSelected && (
                  <g transform="translate(0, -18)">
                    <circle cx="0" cy="0" r="64" fill="url(#auraGlow)" />
                    <circle cx="0" cy="0" r="58" fill="none" stroke="#cffafe" strokeWidth="3.5" filter="url(#glowSoft)" />
                    <circle cx="0" cy="0" r="60" fill="none" stroke="#67e8f9" strokeWidth="1.5" strokeDasharray="14 8" />
                    <g className="animate-aura-spin">
                      <polygon points="0,-68 4,-60 12,-58 4,-56 0,-48 -4,-56 -12,-58 -4,-60" fill="#fef9c3" filter="url(#glowSoft)" />
                      <polygon points="0,68 4,60 12,58 4,56 0,48 -4,56 -12,58 -4,60" fill="#a5f3fc" filter="url(#glowSoft)" />
                    </g>
                  </g>
                )}

                {/* Egg or Dino art */}
                {d.isEgg ? (
                  <g transform="translate(0, -12)">
                    <DinoEggArtwork progress={d.incubateProgress || 0} className="w-24 h-24" />
                  </g>
                ) : (
                  <g transform={`translate(0, 8) scale(${dinoScale})`} className="animate-dino-breathe">
                    <foreignObject x="-56" y="-82" width="112" height="90" style={{ overflow: 'visible' }}>
                      <DinoArtwork speciesId={d.speciesId} stars={d.stars} className="w-full h-full" flip={d.x > 5} />
                    </foreignObject>
                  </g>
                )}

                {/* Signboard */}
                {isSelected && !d.isEgg && (
                  <g transform="translate(0, 34)">
                    <rect x="-24" y="8" width="6" height="18" fill="#6b7280" stroke="#18181b" strokeWidth="1" />
                    <rect x="18" y="8" width="6" height="18" fill="#6b7280" stroke="#18181b" strokeWidth="1" />
                    <rect x="-38" y="-12" width="76" height="24" rx="4" fill="#9ca3af" stroke="#1f2937" strokeWidth="2" />
                    {[0, 1, 2].map((idx) => (
                      <polygon
                        key={idx}
                        transform={`translate(${(idx - 1) * 21}, 0)`}
                        points="0,-8 2.4,-2.6 8.2,-2.2 3.8,1.7 5.2,7.5 0,4.3 -5.2,7.5 -3.8,1.7 -8.2,-2.2 -2.4,-2.6"
                        fill={idx < d.stars ? '#facc15' : '#374151'}
                        stroke="#111827"
                        strokeWidth="1"
                      />
                    ))}
                  </g>
                )}

                {/* Floating bubble */}
                {ready && (
                  <g transform="translate(0, -76)" className="animate-float-bubble">
                    <circle cx="0" cy="0" r="19" fill="rgba(255,251,235,0.96)" stroke="#ca8a04" strokeWidth="2.5" />
                    <g transform="translate(-11, -11)">
                      <CoinsIcon className="w-[22px] h-[22px]" />
                    </g>
                  </g>
                )}
              </g>
            );
          })}

          {/* Front perimeter jungle foliage */}
          {perimeterTrees
            .filter((t) => t.x + t.y >= GRID_SIZE - 1)
            .map((t) => {
              const { sx, sy } = gridToScreen(t.x, t.y);
              return <JungleTree key={t.key} x={sx} y={sy} scale={t.scale} shade={t.shade} type={t.type} />;
            })}

          {/* Iconic Park Entrance Gate with flickering torches at bottom-left road exit */}
          <g transform={`translate(${gridToScreen(4, 9.6).sx}, ${gridToScreen(4, 9.6).sy})`}>
            <ParkGate />
          </g>
        </svg>
      </div>

      {/* Placement Mode Banner */}
      {placementMode && (
        <div className="fixed top-16 md:top-20 left-1/2 -translate-x-1/2 z-30 steel-plate px-4 py-2 flex items-center gap-3">
          <span className="font-display font-semibold tracking-wide text-sm md:text-base text-amber-200 whitespace-nowrap">
            Toque em uma clareira verde para posicionar:{' '}
            <strong className="text-white">
              {placementMode.kind === 'dino'
                ? DINO_SPECIES[placementMode.itemId as keyof typeof DINO_SPECIES]?.name
                : STRUCTURE_MAP[placementMode.itemId]?.name}
            </strong>
          </span>
          <button
            type="button"
            onClick={onCancelPlacement}
            className="steel-btn-red p-1.5 cursor-pointer flex items-center justify-center"
            title="Cancelar"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
      )}

      {/* Selected Dinosaur / Egg Action Card */}
      {selectedDino && !placementMode && (() => {
        if (selectedDino.isEgg) {
          const prog = selectedDino.incubateProgress || 0;
          return (
            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 md:left-auto md:right-4 md:translate-x-0 z-30 steel-plate p-4 w-[calc(100vw-24px)] max-w-[340px] text-center">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display font-bold text-lg text-amber-300 text-outline">Ovo de Dinossauro</h3>
                <button type="button" onClick={() => onSelectEntity(null)} className="text-zinc-200 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex justify-center my-2">
                <DinoEggArtwork progress={prog} className="w-20 h-20" />
              </div>
              <p className="text-xs text-zinc-200 mb-2">
                Toque ou clique no botão abaixo para aquecer e chocar o ovo do seu primeiro dinossauro!
              </p>
              <div className="mb-3">
                <div className="flex justify-between text-[11px] text-zinc-200 mb-1 tabular-nums">
                  <span>Progresso da Incubação</span>
                  <span className="font-bold text-amber-300">{prog}/3</span>
                </div>
                <div className="steel-well h-3 rounded-sm overflow-hidden p-[2px]">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                    style={{ width: `${(prog / 3) * 100}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => onHatchEgg(selectedDino.uid)}
                className="steel-btn-orange w-full py-2.5 font-display font-bold text-sm uppercase text-white cursor-pointer"
              >
                Chocar Ovo!
              </button>
            </div>
          );
        }

        const sp = DINO_SPECIES[selectedDino.speciesId];
        const stats = getDinoStats(selectedDino.speciesId, selectedDino.level, selectedDino.stars);
        const bonus = getAdjacencyBonus(state, selectedDino.x, selectedDino.y);
        const ready = (nowMs - selectedDino.lastCollected) / 1000 >= sp.coinIntervalSec;
        const secLeft = Math.max(0, Math.ceil(sp.coinIntervalSec - (nowMs - selectedDino.lastCollected) / 1000));
        const isHerb = sp.diet === 'herbivoro';
        const foodAvail = isHerb ? state.crops : state.meat;
        const canFeed = foodAvail >= stats.feedCost && selectedDino.level < 40;

        return (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 md:left-auto md:right-4 md:translate-x-0 z-30 steel-plate p-3 w-[calc(100vw-24px)] max-w-[360px]">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-14 h-14 steel-well rounded-md flex items-center justify-center shrink-0 overflow-hidden">
                  <DinoArtwork speciesId={selectedDino.speciesId} stars={selectedDino.stars} className="w-14 h-12" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-bold text-lg text-white leading-tight text-outline">
                      {sp.name}
                    </h3>
                    <span className="font-display text-xs font-bold text-amber-300 tabular-nums">
                      Nv.{selectedDino.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    {[1, 2, 3, 4].map((st) => (
                      <Star
                        key={st}
                        className={`w-3.5 h-3.5 ${
                          st <= selectedDino.stars ? 'fill-amber-400 text-amber-500' : 'text-zinc-600'
                        }`}
                      />
                    ))}
                    <span className="text-[11px] text-zinc-200 ml-1 tabular-nums">
                      · Ferocidade {stats.ferocity}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-200 mt-0.5 tabular-nums">
                    HP {stats.maxHp} · ATQ {stats.atkMin}-{stats.atkMax}
                    {bonus > 0 ? ` · +${bonus}% ouro` : ''}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectEntity(null)}
                className="p-1 text-zinc-200 hover:text-white cursor-pointer"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Feed progress bar */}
            <div className="mb-2.5">
              <div className="flex justify-between text-[11px] text-zinc-200 mb-0.5">
                <span>Progresso p/ Nível {Math.min(40, selectedDino.level + 1)}</span>
                <span className="tabular-nums">{selectedDino.feedProgress}/3</span>
              </div>
              <div className="steel-well h-2.5 rounded-sm overflow-hidden p-[1px]">
                <div
                  className="h-full bg-gradient-to-r from-lime-400 to-emerald-500 transition-all duration-200"
                  style={{ width: `${(selectedDino.feedProgress / 3) * 100}%` }}
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!canFeed}
                onClick={() => onFeedDino(selectedDino.uid)}
                className={`steel-btn-green py-2 px-2 flex items-center justify-center gap-1.5 text-xs font-display font-bold uppercase tracking-wide text-white cursor-pointer ${
                  !canFeed ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isHerb ? <LeafIcon className="w-4 h-4" /> : <MeatIcon className="w-4 h-4" />}
                <span>Alimentar ({stats.feedCost})</span>
              </button>

              <button
                type="button"
                disabled={!ready}
                onClick={() => onCollectDino(selectedDino.uid)}
                className={`steel-btn-orange py-2 px-2 flex items-center justify-center gap-1.5 text-xs font-display font-bold uppercase tracking-wide text-white cursor-pointer ${
                  !ready ? 'opacity-60 cursor-not-allowed' : ''
                }`}
              >
                <Coins className="w-4 h-4" />
                <span>{ready ? `Coletar (${Math.round(stats.coinYield * (1 + bonus / 100))})` : `${secLeft}s`}</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-black/35">
              {selectedDino.stars < 4 ? (
                <button
                  type="button"
                  onClick={() => onEvolveDino(selectedDino.uid)}
                  className="flex items-center gap-1 text-[11px] font-bold text-amber-200 hover:text-amber-100 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Evoluir já ({selectedDino.stars * 4} Notas)</span>
                </button>
              ) : (
                <span className="text-[11px] text-amber-300 font-bold">Evolução Máxima</span>
              )}
              <button
                type="button"
                onClick={() => {
                  onSellDino(selectedDino.uid);
                  onSelectEntity(null);
                }}
                className="text-[11px] text-red-200 hover:text-red-100 underline cursor-pointer"
              >
                Vender
              </button>
            </div>
          </div>
        );
      })()}

      {/* Selected Obstacle (Clear Jungle) */}
      {selectedObstacle && !placementMode && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 steel-plate p-3 w-[290px]">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display font-bold text-base text-white text-outline">
              {selectedObstacle.variant === 'tree'
                ? 'Árvores da Selva'
                : selectedObstacle.variant === 'rock'
                ? 'Rochas Vulcânicas'
                : 'Ruínas Antigas'}
            </h3>
            <button type="button" onClick={() => onSelectEntity(null)} className="text-zinc-200 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-zinc-200 mb-3">
            Limpe este espaço para construir novos habitats ou atrações (+{selectedObstacle.xpReward} XP).
          </p>
          <button
            type="button"
            onClick={() => {
              onClearObstacle(selectedObstacle.uid);
              onSelectEntity(null);
            }}
            className="steel-btn-green w-full py-2 flex items-center justify-center gap-2 text-xs font-display font-bold uppercase tracking-wide text-white cursor-pointer"
          >
            <Axe className="w-4 h-4" />
            <span>Limpar ({selectedObstacle.clearCost} ouro)</span>
          </button>
        </div>
      )}

      {/* Selected Structure info */}
      {selectedStructure && !placementMode && (() => {
        const def = STRUCTURE_MAP[selectedStructure.defId];
        if (!def) return null;
        const ready = def.coinIncome > 0 && (nowMs - selectedStructure.lastCollected) / 1000 >= def.intervalSec;
        const bonus = getAdjacencyBonus(state, selectedStructure.x, selectedStructure.y);
        return (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 steel-plate p-3 w-[300px]">
            <div className="flex items-center justify-between mb-1">
              <h3 className="font-display font-bold text-base text-white text-outline">{def.name}</h3>
              <button type="button" onClick={() => onSelectEntity(null)} className="text-zinc-200 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-200 mb-2">{def.description}</p>
            <div className="text-[11px] text-amber-200 mb-2.5 tabular-nums">
              Bônus de vizinhança: +{def.bonusPercent}%
              {def.coinIncome > 0 ? ` · Renda: ${Math.round(def.coinIncome * (1 + bonus / 100))} / ${def.intervalSec}s` : ''}
            </div>
            {def.coinIncome > 0 && (
              <button
                type="button"
                disabled={!ready}
                onClick={() => onCollectStructure(selectedStructure.uid)}
                className={`steel-btn-orange w-full py-2 flex items-center justify-center gap-2 text-xs font-display font-bold uppercase text-white cursor-pointer ${
                  !ready ? 'opacity-60 cursor-not-allowed' : ''
                }`}
              >
                <Coins className="w-4 h-4" />
                <span>{ready ? 'Coletar Ouro' : 'Produzindo...'}</span>
              </button>
            )}
          </div>
        );
      })()}
    </div>
  );
};

/* ---------- Isometric SVG Helpers ---------- */

const JungleTree: React.FC<{ x: number; y: number; scale: number; shade: string; type: 'canopy' | 'palm' | 'fern' }> = ({
  x,
  y,
  scale,
  shade,
  type,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`} pointerEvents="none">
    {type === 'fern' ? (
      <g>
        <ellipse cx="0" cy="4" rx="28" ry="12" fill="rgba(0,0,0,0.28)" />
        <path d="M0,2 Q-26,-16 -34,-2 Q-18,0 0,2 Z" fill="#3a7d1a" stroke="#183809" strokeWidth="1" />
        <path d="M0,2 Q26,-16 34,-2 Q18,0 0,2 Z" fill="#469620" stroke="#183809" strokeWidth="1" />
        <path d="M0,2 Q-14,-32 -4,-38 Q4,-18 0,2 Z" fill="#52ad26" stroke="#183809" strokeWidth="1" />
        <path d="M0,2 Q14,-28 24,-22 Q10,-8 0,2 Z" fill="#2f6615" stroke="#183809" strokeWidth="1" />
      </g>
    ) : type === 'palm' ? (
      <g>
        <ellipse cx="0" cy="6" rx="22" ry="9" fill="rgba(0,0,0,0.3)" />
        <path d="M-3,4 Q-2,-24 6,-48" stroke="#6b4423" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M6,-48 Q-22,-58 -36,-38 Q-14,-44 6,-48 Z" fill="#4ea822" stroke="#1b4009" strokeWidth="1" />
        <path d="M6,-48 Q32,-60 44,-36 Q20,-42 6,-48 Z" fill="#3a8516" stroke="#1b4009" strokeWidth="1" />
        <path d="M6,-48 Q-10,-78 6,-82 Q12,-64 6,-48 Z" fill="#63c230" stroke="#1b4009" strokeWidth="1" />
        <path d="M6,-48 Q30,-32 34,-18 Q16,-32 6,-48 Z" fill="#2d6b10" stroke="#1b4009" strokeWidth="1" />
      </g>
    ) : (
      <g>
        <ellipse cx="0" cy="8" rx="40" ry="18" fill="rgba(0,0,0,0.32)" />
        <rect x="-6" y="-26" width="12" height="32" fill="#54381c" />
        <circle cx="-18" cy="-34" r="24" fill={shade} stroke="#112b08" strokeWidth="1.2" />
        <circle cx="18" cy="-30" r="22" fill="#275c14" stroke="#112b08" strokeWidth="1.2" />
        <circle cx="0" cy="-48" r="26" fill="#4a8f1f" stroke="#112b08" strokeWidth="1.2" />
        <circle cx="-6" cy="-54" r="14" fill="#6ec034" opacity="0.45" />
      </g>
    )}
  </g>
);

const ObstacleSprite: React.FC<{ variant: 'tree' | 'rock' | 'ruins' }> = ({ variant }) => {
  if (variant === 'rock') {
    return (
      <g>
        <ellipse cx="0" cy="6" rx="34" ry="15" fill="rgba(0,0,0,0.35)" />
        <path d="M-28,6 L-18,-22 L6,-30 L28,-8 L30,8 L0,14 Z" fill="#78716c" stroke="#292524" strokeWidth="2" />
        <path d="M-18,-22 L6,-30 L4,0 L-16,4 Z" fill="#a8a29e" opacity="0.5" />
        <path d="M-12,-4 Q2,-18 14,-2" fill="#4d7c0f" opacity="0.65" />
      </g>
    );
  }
  if (variant === 'ruins') {
    return (
      <g>
        <ellipse cx="0" cy="6" rx="38" ry="16" fill="rgba(0,0,0,0.38)" />
        <rect x="-24" y="-34" width="14" height="40" fill="#a8a29e" stroke="#292524" strokeWidth="2" />
        <rect x="10" y="-26" width="14" height="32" fill="#78716c" stroke="#292524" strokeWidth="2" />
        <rect x="-28" y="-38" width="56" height="10" fill="#d6d3d1" stroke="#292524" strokeWidth="2" />
        <path d="M-16,-24 Q0,-12 18,-18" stroke="#4d7c0f" strokeWidth="4" fill="none" />
      </g>
    );
  }
  return <JungleTree x={0} y={0} scale={0.9} shade="#2b6116" type="palm" />;
};

const StructureSprite: React.FC<{ defId: string }> = ({ defId }) => {
  const def = STRUCTURE_MAP[defId];
  if (!def) return null;

  if (def.glyph === 'road') {
    return (
      <g>
        <polygon points="0,-27 52,0 0,27 -52,0" fill="#8f836d" stroke="#5c5344" strokeWidth="1.5" />
        <polygon points="0,-20 38,0 0,20 -38,0" fill="#a69a82" opacity="0.65" />
        <path d="M-18,-4 L-6,2 M6,-2 L18,4" stroke="#5c5344" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.6" />
      </g>
    );
  }

  if (def.glyph === 'torch') {
    return (
      <g>
        <ellipse cx="0" cy="4" rx="18" ry="8" fill="rgba(0,0,0,0.35)" />
        <rect x="-5" y="-34" width="10" height="38" fill="#5c3317" stroke="#291205" strokeWidth="1.5" />
        <path d="M-10,-32 L10,-32 L7,-22 L-7,-22 Z" fill="#44403c" stroke="#1c1917" strokeWidth="1.5" />
        <path d="M0,-54 Q11,-40 6,-32 Q0,-28 -6,-32 Q-11,-40 0,-54 Z" fill="#f97316" className="animate-flame" />
        <path d="M0,-46 Q5,-38 3,-33 Q0,-30 -3,-33 Q-5,-38 0,-46 Z" fill="#fef08a" className="animate-flame" />
      </g>
    );
  }

  if (def.glyph === 'palm') {
    return <JungleTree x={0} y={2} scale={0.95} shade="#15803d" type="palm" />;
  }

  if (def.glyph === 'amber') {
    return (
      <g>
        <ellipse cx="0" cy="6" rx="26" ry="12" fill="rgba(0,0,0,0.4)" />
        <polygon points="-14,4 14,4 18,-6 -18,-6" fill="#57534e" stroke="#1c1917" strokeWidth="1.5" />
        <polygon points="0,-58 18,-30 12,-4 -12,-4 -18,-30" fill="#f59e0b" stroke="#78350f" strokeWidth="2" />
        <polygon points="0,-50 9,-30 4,-10 -6,-10" fill="#fef08a" opacity="0.65" />
      </g>
    );
  }

  if (def.glyph === 'fossil') {
    return (
      <g>
        <ellipse cx="0" cy="6" rx="30" ry="14" fill="rgba(0,0,0,0.4)" />
        <polygon points="-22,6 22,6 26,-6 -26,-6" fill="#57534e" stroke="#1c1917" strokeWidth="1.8" />
        <path d="M-18,-8 Q-20,-38 4,-40 Q26,-38 22,-18 L10,-16 L12,-8 Z" fill="#e7e5e4" stroke="#44403c" strokeWidth="2" />
        <circle cx="8" cy="-28" r="5" fill="#292524" />
        <path d="M-6,-16 L-3,-11 L0,-16 L4,-11 L8,-16" stroke="#44403c" strokeWidth="1.5" fill="none" />
      </g>
    );
  }

  // Isometric building (Visitor Center / Burger / Souvenir / DNA Lab)
  return (
    <g>
      <ellipse cx="0" cy="6" rx="48" ry="22" fill="rgba(0,0,0,0.42)" />
      {/* Base */}
      <polygon points="0,24 44,2 0,-20 -44,2" fill="#4b5563" stroke="#111827" strokeWidth="1.5" />
      {/* Left wall */}
      <polygon points="-44,2 0,24 0,-18 -44,-40" fill={def.color} stroke="#1f2937" strokeWidth="1.8" />
      {/* Right wall */}
      <polygon points="44,2 0,24 0,-18 44,-40" fill="#9ca3af" opacity="0.88" stroke="#1f2937" strokeWidth="1.8" />
      {/* Door & glowing windows */}
      <polygon points="-20,14 -8,20 -8,4 -20,-2" fill="#1e293b" />
      <polygon points="10,12 24,5 24,-7 10,0" fill="#fef08a" opacity="0.8" stroke="#451a03" strokeWidth="1" />
      {/* Roof */}
      <polygon points="0,-58 48,-36 0,-14 -48,-36" fill={def.roofColor} stroke="#18181b" strokeWidth="2" />
      <polygon points="0,-58 48,-36 0,-24 -48,-36" fill="rgba(255,255,255,0.18)" />
    </g>
  );
};

/* Iconic Park Gate with flickering torches (bottom-left of screenshot 1!) */
const ParkGate: React.FC = () => (
  <g transform="scale(1.15)">
    {/* Pillars */}
    <polygon points="-64,20 -44,20 -38,-48 -58,-48" fill="#6b5e50" stroke="#1c1917" strokeWidth="2.5" />
    <polygon points="44,20 64,20 58,-48 38,-48" fill="#54493e" stroke="#1c1917" strokeWidth="2.5" />
    {/* Arch banner */}
    <path d="M-46,-44 Q0,-64 46,-44 L44,-22 Q0,-40 -44,-22 Z" fill="#1f1b18" stroke="#78350f" strokeWidth="2.5" />
    <text x="0" y="-31" textAnchor="middle" fill="#facc15" fontFamily="Oswald, sans-serif" fontWeight="700" fontSize="13" letterSpacing="1">
      ISLA JURÁSSICA
    </text>
    {/* Lit flames atop both stone towers */}
    <g transform="translate(-48, -50)">
      <path d="M0,-22 Q9,-8 5,0 Q0,3 -5,0 Q-9,-8 0,-22 Z" fill="#f97316" className="animate-flame" />
      <path d="M0,-14 Q4,-6 2,0 Q-2,0 -4,-6 Z" fill="#fef08a" className="animate-flame" />
    </g>
    <g transform="translate(48, -50)">
      <path d="M0,-22 Q9,-8 5,0 Q0,3 -5,0 Q-9,-8 0,-22 Z" fill="#f97316" className="animate-flame" />
      <path d="M0,-14 Q4,-6 2,0 Q-2,0 -4,-6 Z" fill="#fef08a" className="animate-flame" />
    </g>
  </g>
);
