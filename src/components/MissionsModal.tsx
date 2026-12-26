import React from 'react';
import { GameState } from '../types/game';
import { CashIcon, CoinsIcon, LeafIcon, MeatIcon } from './DinoArtwork';
import { Check, X } from 'lucide-react';
import { sound } from '../services/sound';

interface MissionsModalProps {
  state: GameState;
  isOpen: boolean;
  onClose: () => void;
  onClaim: (missionId: string) => void;
}

export const MissionsModal: React.FC<MissionsModalProps> = ({ state, isOpen, onClose, onClaim }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="steel-plate w-full max-w-[600px] max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-black/40">
          <h2 className="font-display font-bold text-xl text-white text-outline uppercase tracking-wide">
            Missões do Parque
          </h2>
          <button type="button" onClick={onClose} className="steel-btn-red p-1.5 cursor-pointer" aria-label="Fechar">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {state.missions.map((m) => {
            const done = m.progress >= m.target;
            const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
            return (
              <div key={m.id} className="steel-well p-3 rounded border border-zinc-600/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-base text-white">{m.title}</h3>
                    <span className="text-xs font-display font-bold text-amber-300 tabular-nums">
                      {m.progress}/{m.target}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 mt-0.5">{m.description}</p>
                  <div className="w-full h-2 bg-black/70 rounded-sm overflow-hidden mt-1.5">
                    <div
                      className={`h-full transition-all ${done ? 'bg-lime-400' : 'hazard-stripe'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] font-bold tabular-nums">
                    <span className="flex items-center gap-1 text-yellow-300">
                      <CoinsIcon className="w-3.5 h-3.5" /> +{m.rewardCoins}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-300">
                      <CashIcon className="w-3.5 h-3.5" /> +{m.rewardCash}
                    </span>
                    <span className="flex items-center gap-1 text-lime-300">
                      <LeafIcon className="w-3.5 h-3.5" /> +{m.rewardFood}
                    </span>
                    <span className="flex items-center gap-1 text-red-300">
                      <MeatIcon className="w-3.5 h-3.5" /> +{m.rewardMeat}
                    </span>
                  </div>
                </div>

                {m.claimed ? (
                  <span className="flex items-center gap-1 text-xs font-display font-bold text-zinc-400 uppercase px-3 py-1.5 shrink-0">
                    <Check className="w-4 h-4 text-lime-400" /> Concluída
                  </span>
                ) : done ? (
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onClaim(m.id);
                    }}
                    className="steel-btn-green px-4 py-2 font-display font-bold text-xs uppercase text-white shrink-0 cursor-pointer"
                  >
                    Resgatar
                  </button>
                ) : (
                  <span className="text-[11px] font-display text-zinc-400 uppercase px-3 shrink-0">
                    Em progresso
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
