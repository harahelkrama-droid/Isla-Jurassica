import React, { useEffect, useState } from 'react';
import {
  CLASS_LABELS,
  DINO_LIST,
  RARITY_LABELS,
  STRUCTURES,
} from '../data/gameData';
import { GameState, PlacementMode } from '../types/game';
import { CashIcon, CoinsIcon, DinoArtwork } from './DinoArtwork';
import { Lock, X } from 'lucide-react';
import { sound } from '../services/sound';

interface MarketModalProps {
  state: GameState;
  isOpen: boolean;
  initialTab?: 'dinos' | 'buildings' | 'decorations' | 'roads';
  onClose: () => void;
  onStartPlacement: (mode: PlacementMode) => void;
}

export const MarketModal: React.FC<MarketModalProps> = ({
  state,
  isOpen,
  initialTab = 'dinos',
  onClose,
  onStartPlacement,
}) => {
  const [tab, setTab] = useState<'dinos' | 'buildings' | 'decorations' | 'roads'>(initialTab);

  useEffect(() => {
    if (isOpen) setTab(initialTab);
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const filteredStructures = STRUCTURES.filter((s) =>
    tab === 'buildings' ? s.kind === 'building' : tab === 'decorations' ? s.kind === 'decoration' : s.kind === 'road'
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 md:p-6">
      <div className="steel-plate w-full max-w-[960px] max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-black/40">
          <h2 className="font-display font-bold text-xl md:text-2xl text-white text-outline uppercase tracking-wide">
            Mercado do Parque
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="steel-btn-red p-1.5 cursor-pointer"
            aria-label="Fechar Mercado"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 px-4 py-2.5 bg-black/25 overflow-x-auto no-scrollbar">
          {[
            { id: 'dinos', label: 'Dinossauros' },
            { id: 'buildings', label: 'Edifícios' },
            { id: 'decorations', label: 'Decorações' },
            { id: 'roads', label: 'Estradas' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                sound.playClick();
                setTab(t.id as typeof tab);
              }}
              className={`px-4 py-1.5 font-display font-bold text-xs md:text-sm uppercase rounded-sm whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                tab === t.id
                  ? 'steel-btn-orange text-white text-outline'
                  : 'steel-well text-zinc-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Grid Body */}
        <div className="flex-1 overflow-y-auto p-3 md:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tab === 'dinos'
            ? DINO_LIST.map((sp) => {
                const unlocked = state.level >= sp.requiredLevel;
                const canAfford = state.coins >= sp.priceCoins && state.cash >= sp.priceCash;
                return (
                  <div key={sp.id} className="gold-card p-[3px] rounded flex flex-col">
                    <div className="bg-gradient-to-b from-zinc-800 via-zinc-900 to-black rounded-[2px] p-3 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-display font-bold text-base text-amber-200">{sp.name}</span>
                          <span className="text-[10px] text-zinc-300">
                            {CLASS_LABELS[sp.dinoClass]} · {RARITY_LABELS[sp.rarity]}
                          </span>
                        </div>
                        <div className="h-28 flex items-center justify-center bg-radial from-zinc-700/40 to-transparent rounded">
                          <DinoArtwork speciesId={sp.id} stars={1} className="w-32 h-24" />
                        </div>
                        <p className="text-[11px] text-zinc-300 mt-1">{sp.description}</p>
                        <div className="text-[10px] text-lime-300 mt-1 tabular-nums">
                          HP {sp.baseHp} · ATQ {sp.baseAtkMin}-{sp.baseAtkMax} · +{sp.coinRate}g/{sp.coinIntervalSec}s
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={!unlocked || !canAfford}
                        onClick={() => {
                          sound.playClick();
                          onStartPlacement({ kind: 'dino', itemId: sp.id });
                          onClose();
                        }}
                        className={`w-full py-2 font-display font-bold text-xs uppercase flex items-center justify-center gap-2 cursor-pointer ${
                          unlocked && canAfford
                            ? 'steel-btn-green text-white'
                            : 'steel-btn opacity-55 text-zinc-300 cursor-not-allowed'
                        }`}
                      >
                        {!unlocked ? (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Nível {sp.requiredLevel}
                          </>
                        ) : (
                          <>
                            {sp.priceCoins > 0 && (
                              <span className="flex items-center gap-1 tabular-nums">
                                <CoinsIcon className="w-4 h-4" /> {sp.priceCoins.toLocaleString('pt-BR')}
                              </span>
                            )}
                            {sp.priceCash > 0 && (
                              <span className="flex items-center gap-1 tabular-nums">
                                <CashIcon className="w-4 h-4" /> {sp.priceCash}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })
            : filteredStructures.map((st) => {
                const unlocked = state.level >= st.requiredLevel;
                const canAfford = state.coins >= st.priceCoins && state.cash >= st.priceCash;
                return (
                  <div key={st.id} className="steel-well p-3 rounded flex flex-col justify-between gap-2.5 border border-zinc-600/60">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-display font-bold text-base text-white">{st.name}</h3>
                        <span className="text-[10px] text-amber-300 font-bold tabular-nums">
                          +{st.bonusPercent}% bônus
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300">{st.description}</p>
                      {st.coinIncome > 0 && (
                        <div className="text-[11px] text-lime-300 mt-1.5 tabular-nums">
                          Lucro: {st.coinIncome} ouro a cada {st.intervalSec}s
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked || !canAfford}
                      onClick={() => {
                        sound.playClick();
                        onStartPlacement({ kind: 'structure', itemId: st.id });
                        onClose();
                      }}
                      className={`w-full py-2 font-display font-bold text-xs uppercase flex items-center justify-center gap-2 cursor-pointer ${
                        unlocked && canAfford
                          ? 'steel-btn-green text-white'
                          : 'steel-btn opacity-55 text-zinc-300 cursor-not-allowed'
                      }`}
                    >
                      {!unlocked ? (
                        <>
                          <Lock className="w-3.5 h-3.5" /> Nível {st.requiredLevel}
                        </>
                      ) : (
                        <>
                          {st.priceCoins > 0 && (
                            <span className="flex items-center gap-1 tabular-nums">
                              <CoinsIcon className="w-4 h-4" /> {st.priceCoins.toLocaleString('pt-BR')}
                            </span>
                          )}
                          {st.priceCash > 0 && (
                            <span className="flex items-center gap-1 tabular-nums">
                              <CashIcon className="w-4 h-4" /> {st.priceCash}
                            </span>
                          )}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
};
