import React, { useEffect, useState } from 'react';
import { HARBOR_TIERS } from '../data/gameData';
import { GameState } from '../types/game';
import { CashIcon, CoinsIcon, LeafIcon, MeatIcon } from './DinoArtwork';
import { ArrowUp, Clock, ShoppingCart, Zap } from 'lucide-react';
import { sound } from '../services/sound';

interface HarborViewProps {
  state: GameState;
  nowMs: number;
  initialHarbor?: 'crops' | 'meat';
  onStartHarbor: (harborId: 'crops' | 'meat', tierId: string) => void;
  onCollectHarbor: (harborId: 'crops' | 'meat') => void;
  onUpgradeHarbor: (harborId: 'crops' | 'meat') => void;
  onInstantFinish: (harborId: 'crops' | 'meat') => void;
  onOpenMarket: () => void;
}

function formatTimer(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}m${String(s).padStart(2, '0')}s`;
}

export const HarborView: React.FC<HarborViewProps> = ({
  state,
  nowMs,
  initialHarbor = 'crops',
  onStartHarbor,
  onCollectHarbor,
  onUpgradeHarbor,
  onInstantFinish,
  onOpenMarket,
}) => {
  const [selectedId, setSelectedId] = useState<'crops' | 'meat'>(initialHarbor);
  const [selectedTierId, setSelectedTierId] = useState<string>('t1');

  useEffect(() => {
    setSelectedId(initialHarbor);
  }, [initialHarbor]);

  const harbor = state.harbors[selectedId];
  const tier = HARBOR_TIERS.find((t) => t.id === selectedTierId) || HARBOR_TIERS[0];
  const upgradeCost = harbor.level * 1200;
  const remainingMs = harbor.status === 'producing' ? Math.max(0, harbor.endsAt - nowMs) : 0;
  const totalTierMs = (HARBOR_TIERS.find((t) => t.id === harbor.activeTierId)?.durationSec || 20) * 1000;
  const progressPct = harbor.status === 'ready' ? 100 : harbor.status === 'producing' ? Math.min(100, Math.round(((totalTierMs - remainingMs) / totalTierMs) * 100)) : 0;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0c354c]">
      {/* Animated coastal isometric harbor scene matching screenshot 2 */}
      <svg viewBox="0 0 1280 760" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <linearGradient id="oceanGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0a2e45" />
            <stop offset="48%" stopColor="#0f4766" />
            <stop offset="100%" stopColor="#061d2b" />
          </linearGradient>
          <linearGradient id="concreteDeck" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e5dcc8" />
            <stop offset="100%" stopColor="#c2b499" />
          </linearGradient>
          <linearGradient id="rockCliff" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7a6d56" />
            <stop offset="100%" stopColor="#3d3528" />
          </linearGradient>
        </defs>

        {/* Deep Ocean */}
        <rect width="1280" height="760" fill="url(#oceanGrad)" />
        {/* Animated water ripples */}
        {[
          { x: 90, y: 310, w: 130 },
          { x: 240, y: 490, w: 160 },
          { x: 110, y: 600, w: 180 },
          { x: 430, y: 640, w: 140 },
          { x: 700, y: 690, w: 210 },
          { x: 380, y: 420, w: 95 },
        ].map((r, i) => (
          <path
            key={i}
            d={`M${r.x},${r.y} Q${r.x + r.w * 0.25},${r.y - 7} ${r.x + r.w * 0.5},${r.y} T${r.x + r.w},${r.y}`}
            stroke="rgba(186,230,253,0.35)"
            strokeWidth="3"
            fill="none"
            className="animate-water"
          />
        ))}

        {/* Coastal island cliff & lush jungle top-right */}
        <path d="M520,0 L1280,0 L1280,680 Q1120,620 980,480 Q820,360 660,260 Q580,180 520,0 Z" fill="#46751b" />
        <path d="M600,0 L1280,0 L1280,460 Q1140,360 980,220 Q800,110 600,0 Z" fill="#2c5210" />
        {/* Rocky shoreline */}
        <path d="M560,290 Q620,240 690,275 Q740,315 690,365 Q610,370 560,290 Z" fill="url(#rockCliff)" stroke="#241e17" strokeWidth="3" />
        <path d="M980,180 Q1050,150 1120,200 Q1090,270 1000,255 Z" fill="url(#rockCliff)" stroke="#241e17" strokeWidth="3" />

        {/* Stone Tunnel entrance into the island */}
        <g transform="translate(885, 195)">
          <path d="M-85,55 Q-72,-52 15,-45 Q88,-38 92,48 Z" fill="#57534e" stroke="#1c1917" strokeWidth="3" />
          <path d="M-64,52 Q-56,-28 12,-24 Q68,-18 70,48 Z" fill="#18181b" stroke="#cbd5e1" strokeWidth="6" />
          {/* Road emerging from tunnel */}
          <polygon points="-58,52 66,46 -130,175 -290,145" fill="#7d725d" stroke="#3d3528" strokeWidth="2.5" />
        </g>

        {/* === CROPS HARBOR (Left Upper Concrete Dock — green containers) === */}
        <g
          className="cursor-pointer"
          onClick={() => {
            sound.playClick();
            setSelectedId('crops');
          }}
        >
          {/* Dock concrete deck with yellow hazard curb */}
          <polygon
            points="160,255 445,140 650,235 610,315 390,410 175,325"
            fill="url(#concreteDeck)"
            stroke={selectedId === 'crops' ? '#4ade80' : '#facc15'}
            strokeWidth={selectedId === 'crops' ? '7' : '5'}
          />
          <polygon points="175,325 390,410 390,432 175,346" fill="#4b5563" stroke="#18181b" strokeWidth="2" />
          <polygon points="390,410 610,315 610,336 390,432" fill="#374151" stroke="#18181b" strokeWidth="2" />

          {/* Moored Green Supply Boat */}
          <g transform="translate(230, 385)" className="animate-boat">
            <path d="M-62,0 L56,0 L76,22 L42,40 L-46,36 Z" fill="#15803d" stroke="#052e16" strokeWidth="2.5" />
            <rect x="-24" y="-22" width="46" height="24" fill="#f8fafc" stroke="#1e293b" strokeWidth="2" />
            <rect x="-12" y="-14" width="22" height="10" fill="#0ea5e9" />
            <rect x="28" y="-10" width="20" height="14" fill="#f97316" stroke="#431407" strokeWidth="1.5" />
          </g>

          {/* Warehouse */}
          <g transform="translate(415, 225)">
            <polygon points="-85,20 -10,55 75,18 0,-18" fill="#52525b" stroke="#18181b" strokeWidth="2" />
            <polygon points="-85,20 -10,55 -10,12 -85,-22" fill="#71717a" stroke="#18181b" strokeWidth="2" />
            <polygon points="-10,55 75,18 75,-24 -10,12" fill="#52525b" stroke="#18181b" strokeWidth="2" />
            {/* Curved hangar roof */}
            <path d="M-92,-18 Q-48,-76 6,-56 L78,-22 Q24,-40 -10,12 Z" fill="#6b7280" stroke="#18181b" strokeWidth="2.5" />
            {/* Green cargo door */}
            <polygon points="-64,28 -26,45 -26,12 -64,-5" fill="#16a34a" stroke="#052e16" strokeWidth="2" />
          </g>

          {/* Green & orange cargo containers */}
          <g transform="translate(300, 215)">
            <polygon points="0,0 38,-16 70,-2 32,14" fill="#22c55e" stroke="#14532d" strokeWidth="1.5" />
            <polygon points="0,0 32,14 32,36 0,22" fill="#16a34a" stroke="#14532d" strokeWidth="1.5" />
            <polygon points="32,14 70,-2 70,20 32,36" fill="#15803d" stroke="#14532d" strokeWidth="1.5" />
          </g>
          <rect x="498" y="252" width="32" height="22" fill="#16a34a" stroke="#052e16" strokeWidth="1.5" />
          <rect x="536" y="232" width="24" height="20" fill="#ea580c" stroke="#431407" strokeWidth="1.5" />

          {/* Floating badge on Crops Harbor */}
          <g transform="translate(390, 355)">
            <rect x="-86" y="-22" width="172" height="44" rx="6" fill="rgba(17,24,39,0.88)" stroke={selectedId === 'crops' ? '#4ade80' : '#64748b'} strokeWidth="2" />
            <g transform="translate(-74, -12)">
              <LeafIcon className="w-6 h-6" />
            </g>
            <text x="-40" y="-3" fill="#fff" fontFamily="Oswald, sans-serif" fontWeight="700" fontSize="14">
              PORTO DE PLANTAS · Nv.{state.harbors.crops.level}
            </text>
            <text x="-40" y="14" fill={state.harbors.crops.status === 'ready' ? '#4ade80' : '#facc15'} fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="11">
              {state.harbors.crops.status === 'ready'
                ? `PRONTO! +${state.harbors.crops.pendingYield} folhas`
                : state.harbors.crops.status === 'producing'
                ? formatTimer(Math.max(0, state.harbors.crops.endsAt - nowMs))
                : 'Aguardando envio'}
            </text>
          </g>
        </g>

        {/* === MEAT HARBOR (Right Lower Concrete Dock — red containers + yellow crane) === */}
        <g
          className="cursor-pointer"
          onClick={() => {
            sound.playClick();
            setSelectedId('meat');
          }}
        >
          <polygon
            points="595,435 840,320 1125,445 875,590"
            fill="url(#concreteDeck)"
            stroke={selectedId === 'meat' ? '#f87171' : '#facc15'}
            strokeWidth={selectedId === 'meat' ? '7' : '5'}
          />
          <polygon points="595,435 875,590 875,612 595,456" fill="#4b5563" stroke="#18181b" strokeWidth="2" />
          <polygon points="875,590 1125,445 1125,468 875,612" fill="#374151" stroke="#18181b" strokeWidth="2" />

          {/* Moored Red Cargo Boat */}
          <g transform="translate(650, 520)" className="animate-boat">
            <path d="M-56,0 L52,0 L68,18 L36,36 L-44,32 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2.5" />
            <rect x="-20" y="-20" width="42" height="22" fill="#e5e7eb" stroke="#1e293b" strokeWidth="2" />
            <rect x="-8" y="-12" width="18" height="8" fill="#0ea5e9" />
          </g>

          {/* Meat Warehouse */}
          <g transform="translate(840, 425)">
            <polygon points="-85,20 -10,55 75,18 0,-18" fill="#52525b" stroke="#18181b" strokeWidth="2" />
            <polygon points="-85,20 -10,55 -10,12 -85,-22" fill="#71717a" stroke="#18181b" strokeWidth="2" />
            <polygon points="-10,55 75,18 75,-24 -10,12" fill="#52525b" stroke="#18181b" strokeWidth="2" />
            <path d="M-92,-18 Q-48,-76 6,-56 L78,-22 Q24,-40 -10,12 Z" fill="#52525b" stroke="#18181b" strokeWidth="2.5" />
            {/* Red cargo door */}
            <polygon points="-64,28 -26,45 -26,12 -64,-5" fill="#dc2626" stroke="#450a0a" strokeWidth="2" />
          </g>

          {/* Red stacked containers */}
          <g transform="translate(908, 430)">
            <polygon points="0,0 44,-18 82,-2 38,16" fill="#ef4444" stroke="#450a0a" strokeWidth="1.5" />
            <polygon points="0,0 38,16 38,44 0,28" fill="#b91c1c" stroke="#450a0a" strokeWidth="1.5" />
            <polygon points="38,16 82,-2 82,26 38,44" fill="#991b1b" stroke="#450a0a" strokeWidth="1.5" />
          </g>

          {/* Animated Yellow Harbor Crane */}
          <g transform="translate(760, 515)">
            <rect x="-16" y="-8" width="32" height="16" fill="#eab308" stroke="#422006" strokeWidth="2" />
            <g className={state.harbors.meat.status === 'producing' ? 'animate-crane' : ''}>
              <line x1="0" y1="-8" x2="0" y2="-68" stroke="#facc15" strokeWidth="6" />
              <line x1="0" y1="-68" x2="54" y2="-48" stroke="#eab308" strokeWidth="5" />
              <line x1="48" y1="-50" x2="48" y2="-16" stroke="#1f2937" strokeWidth="2" />
              <rect x="40" y="-18" width="16" height="14" fill="#ea580c" stroke="#431407" strokeWidth="1.5" />
            </g>
          </g>

          {/* Floating badge on Meat Harbor */}
          <g transform="translate(885, 535)">
            <rect x="-86" y="-22" width="172" height="44" rx="6" fill="rgba(17,24,39,0.88)" stroke={selectedId === 'meat' ? '#f87171' : '#64748b'} strokeWidth="2" />
            <g transform="translate(-74, -12)">
              <MeatIcon className="w-6 h-6" />
            </g>
            <text x="-40" y="-3" fill="#fff" fontFamily="Oswald, sans-serif" fontWeight="700" fontSize="14">
              PORTO DE CARNES · Nv.{state.harbors.meat.level}
            </text>
            <text x="-40" y="14" fill={state.harbors.meat.status === 'ready' ? '#4ade80' : '#facc15'} fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="700" fontSize="11">
              {state.harbors.meat.status === 'ready'
                ? `PRONTO! +${state.harbors.meat.pendingYield} carne`
                : state.harbors.meat.status === 'producing'
                ? formatTimer(Math.max(0, state.harbors.meat.endsAt - nowMs))
                : 'Aguardando envio'}
            </text>
          </g>
        </g>
      </svg>

      {/* Harbor Production Tier & Info Card (above bottom-right dock) */}
      <div className="fixed bottom-24 right-3 md:right-5 z-20 steel-plate p-3 w-[calc(100vw-24px)] max-w-[360px]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            {selectedId === 'crops' ? <LeafIcon className="w-6 h-6" /> : <MeatIcon className="w-6 h-6" />}
            <div>
              <h2 className="font-display font-bold text-base md:text-lg text-white text-outline leading-none">
                {harbor.name}
              </h2>
              <span className="text-[11px] text-zinc-200 tabular-nums">
                Nível {harbor.level} · Bônus +{Math.round((harbor.level - 1) * 35)}% produção
              </span>
            </div>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setSelectedId('crops')}
              className={`px-2 py-1 text-[11px] font-bold rounded cursor-pointer ${
                selectedId === 'crops' ? 'bg-green-600 text-white' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              Plantas
            </button>
            <button
              type="button"
              onClick={() => setSelectedId('meat')}
              className={`px-2 py-1 text-[11px] font-bold rounded cursor-pointer ${
                selectedId === 'meat' ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              Carnes
            </button>
          </div>
        </div>

        {/* Status or Tier picker */}
        {harbor.status === 'idle' ? (
          <div className="grid grid-cols-4 gap-1.5 mb-2.5">
            {HARBOR_TIERS.map((t) => {
              const qty = Math.round(t.yieldAmount * (1 + (harbor.level - 1) * 0.35));
              const active = t.id === selectedTierId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setSelectedTierId(t.id);
                  }}
                  className={`p-1.5 rounded text-center cursor-pointer transition-all border ${
                    active
                      ? 'bg-amber-500/25 border-amber-400 text-white'
                      : 'steel-well border-zinc-700 text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  <div className="font-display font-bold text-xs">{t.label}</div>
                  <div className="text-[10px] text-lime-300 font-bold tabular-nums">+{qty}</div>
                  <div className="text-[9px] text-amber-300 tabular-nums">{t.coinCost}g</div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mb-2.5">
            <div className="flex justify-between text-xs text-zinc-100 mb-1 tabular-nums">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-300" />
                {harbor.status === 'ready' ? 'Carga pronta no cais!' : formatTimer(remainingMs)}
              </span>
              <span className="font-bold text-lime-300">+{harbor.pendingYield}</span>
            </div>
            <div className="steel-well h-3 rounded-sm overflow-hidden p-[2px]">
              <div
                className={`h-full transition-all duration-500 ${
                  harbor.status === 'ready' ? 'bg-lime-400' : 'hazard-stripe'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Exact reference bottom contextual buttons: ATIVAR / COLETAR / MELHORAR / MERCADO */}
        <div className="grid grid-cols-4 gap-1.5">
          {harbor.status === 'producing' ? (
            <button
              type="button"
              onClick={() => onInstantFinish(selectedId)}
              className="steel-btn-orange py-2 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
              title="Acelerar envio"
            >
              <Zap className="w-4 h-4 text-white" />
              <span className="font-display text-[10px] font-bold uppercase text-white leading-none">1 Nota</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={harbor.status !== 'idle'}
              onClick={() => onStartHarbor(selectedId, tier.id)}
              className={`steel-btn py-2 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                harbor.status !== 'idle' ? 'opacity-45 cursor-not-allowed' : ''
              }`}
              title={`Ativar (${tier.coinCost} ouro)`}
            >
              <Clock className="w-4 h-4 text-white" />
              <span className="font-display text-[10px] font-bold uppercase text-white leading-none">Ativar</span>
            </button>
          )}

          <button
            type="button"
            disabled={harbor.status !== 'ready'}
            onClick={() => onCollectHarbor(selectedId)}
            className={`steel-btn-green py-2 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              harbor.status !== 'ready' ? 'opacity-45 cursor-not-allowed' : ''
            }`}
          >
            <CoinsIcon className="w-4 h-4" />
            <span className="font-display text-[10px] font-bold uppercase text-white leading-none">Coletar</span>
          </button>

          <button
            type="button"
            onClick={() => onUpgradeHarbor(selectedId)}
            className="steel-btn py-2 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
            title={`Melhorar (${upgradeCost} ouro)`}
          >
            <ArrowUp className="w-4 h-4 text-sky-300" />
            <span className="font-display text-[10px] font-bold uppercase text-white leading-none">Melhorar</span>
          </button>

          <button
            type="button"
            onClick={onOpenMarket}
            className="steel-btn py-2 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-amber-200" />
            <span className="font-display text-[10px] font-bold uppercase text-white leading-none">Mercado</span>
          </button>
        </div>

        {/* Tiny helper row for exact costs */}
        <div className="flex items-center justify-between text-[10px] text-zinc-200 mt-1.5 tabular-nums">
          <span>Ativar: {tier.coinCost} ouro</span>
          <span className="flex items-center gap-1">
            Melhorar: {upgradeCost} ouro <CashIcon className="w-3 h-3 hidden" />
          </span>
        </div>
      </div>
    </div>
  );
};
