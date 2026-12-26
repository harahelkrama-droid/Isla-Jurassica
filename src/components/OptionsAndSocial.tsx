import React from 'react';
import { GameState } from '../types/game';
import { CoinsIcon, LeafIcon } from './DinoArtwork';
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { sound } from '../services/sound';

interface OptionsModalProps {
  state: GameState;
  isOpen: boolean;
  onClose: () => void;
  onToggleSound: () => void;
  onResetGame: () => void;
}

export const OptionsModal: React.FC<OptionsModalProps> = ({
  state,
  isOpen,
  onClose,
  onToggleSound,
  onResetGame,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="steel-plate w-full max-w-[440px] p-4">
        <div className="flex items-center justify-between pb-3 border-b border-black/40">
          <h2 className="font-display font-bold text-xl text-white text-outline uppercase">Opções</h2>
          <button type="button" onClick={onClose} className="steel-btn-red p-1.5 cursor-pointer" aria-label="Fechar">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="space-y-3 py-4">
          <button
            type="button"
            onClick={() => {
              onToggleSound();
            }}
            className="steel-btn w-full py-3 px-4 flex items-center justify-between text-white font-display font-bold cursor-pointer"
          >
            <span className="flex items-center gap-2 uppercase">
              {state.soundEnabled ? <Volume2 className="w-5 h-5 text-lime-300" /> : <VolumeX className="w-5 h-5 text-red-400" />}
              Efeitos Sonoros
            </span>
            <span className={state.soundEnabled ? 'text-lime-300' : 'text-red-300'}>
              {state.soundEnabled ? 'LIGADO' : 'DESLIGADO'}
            </span>
          </button>

          <div className="steel-well p-3 rounded text-xs text-zinc-200 space-y-1">
            <div className="font-display font-bold text-amber-300 uppercase mb-1">Resumo do Parque</div>
            <div className="flex justify-between tabular-nums"><span>Nível:</span><strong>{state.level}</strong></div>
            <div className="flex justify-between tabular-nums"><span>Dinossauros:</span><strong>{state.dinos.length}</strong></div>
            <div className="flex justify-between tabular-nums"><span>Construções:</span><strong>{state.structures.length}</strong></div>
            <div className="flex justify-between tabular-nums"><span>Vitórias na Arena:</span><strong>{state.totalWins}</strong></div>
          </div>

          <div className="steel-well p-3 rounded text-[11px] text-zinc-300">
            <strong className="text-white">Controles:</strong> arraste para mover o mapa, use o scroll do mouse para dar zoom, toque nos dinos para alimentar ou coletar ouro e use o botão vermelho inferior esquerdo para alternar entre <strong>Parque</strong>, <strong>Porto</strong> e <strong>Arena</strong>.
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onResetGame();
              onClose();
            }}
            className="steel-btn-red w-full py-2.5 font-display font-bold uppercase text-white flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reiniciar Progresso</span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface SocialModalProps {
  state: GameState;
  isOpen: boolean;
  onClose: () => void;
  onVisit: (id: string) => void;
}

export const SocialModal: React.FC<SocialModalProps> = ({ state, isOpen, onClose, onVisit }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
      <div className="steel-plate w-full max-w-[540px] max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-black/40">
          <h2 className="font-display font-bold text-xl text-white text-outline uppercase">
            Parques Vizinhos
          </h2>
          <button type="button" onClick={onClose} className="steel-btn-red p-1.5 cursor-pointer" aria-label="Fechar">
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
          {state.neighbors.map((n) => (
            <div key={n.id} className="steel-well p-3 rounded border border-zinc-600/50 flex items-center justify-between gap-3">
              <div>
                <div className="font-display font-bold text-base text-white">{n.name}</div>
                <div className="text-xs text-zinc-300 tabular-nums">
                  Nv.{n.level} · {n.dinoCount} dinos · Ferocidade {n.ferocity}
                </div>
                <div className="flex items-center gap-3 text-[11px] font-bold mt-1 tabular-nums">
                  <span className="flex items-center gap-1 text-yellow-300">
                    <CoinsIcon className="w-3.5 h-3.5" /> +{n.bonusCoins}
                  </span>
                  <span className="flex items-center gap-1 text-lime-300">
                    <LeafIcon className="w-3.5 h-3.5" /> +{n.bonusFood} comida
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={n.visitedToday}
                onClick={() => onVisit(n.id)}
                className={`px-4 py-2 font-display font-bold text-xs uppercase cursor-pointer ${
                  n.visitedToday ? 'steel-btn opacity-45 text-zinc-400 cursor-not-allowed' : 'steel-btn-green text-white'
                }`}
              >
                {n.visitedToday ? 'Visitado' : 'Visitar'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
