import React, { useEffect, useState } from 'react';
import {
  ARENA_OPPONENTS,
  CLASS_LABELS,
  DINO_SPECIES,
  getDinoStats,
} from '../data/gameData';
import { ArenaOpponent, GameState } from '../types/game';
import { DinoArtwork, PredatorEmblem } from './DinoArtwork';
import { ChevronLeft, ChevronRight, Swords, X } from 'lucide-react';
import { sound } from '../services/sound';

interface ArenaLobbyProps {
  state: GameState;
  opponentIndex: number;
  onChangeOpponent: (idx: number) => void;
  onToggleDino: (uid: string) => void;
  onCancel: () => void;
  onStartBattle: (opponent: ArenaOpponent) => void;
}

export const ArenaLobby: React.FC<ArenaLobbyProps> = ({
  state,
  opponentIndex,
  onChangeOpponent,
  onToggleDino,
  onCancel,
  onStartBattle,
}) => {
  const [countdown, setCountdown] = useState(30);
  const opponent = ARENA_OPPONENTS[opponentIndex % ARENA_OPPONENTS.length];

  const selectedDinos = state.arenaTeamUids
    .map((uid) => state.dinos.find((d) => d.uid === uid))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const teamFerocity = selectedDinos.reduce((sum, d) => {
    return sum + getDinoStats(d.speciesId, d.level, d.stars).ferocity;
  }, 0);

  const oppFerocity = opponent.team.reduce((sum, m) => {
    return sum + getDinoStats(m.speciesId, m.level, m.stars).ferocity;
  }, 0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [opponentIndex]);

  const handleFight = () => {
    if (selectedDinos.length === 0) return;
    sound.playRoar(0.85);
    onStartBattle(opponent);
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center px-2 pt-14 pb-3 md:px-6 md:pt-20 md:pb-6 overflow-y-auto"
      style={{
        background:
          'repeating-linear-gradient(60deg, rgba(255,255,255,0.025) 0px, rgba(255,255,255,0.025) 14px, transparent 14px, transparent 28px), radial-gradient(circle at 50% 45%, #27272a 0%, #09090b 80%)',
      }}
    >
      {/* Main Brushed Steel Matchup Frame matching screenshot 3 */}
      <div className="steel-plate w-full max-w-[1040px] p-3 md:p-5 flex flex-col gap-3">
        {/* Header countdown strip */}
        <div className="flex items-center justify-center">
          <div className="steel-well px-5 py-1.5 rounded-sm border border-zinc-500/50">
            <span className="font-display font-bold text-sm sm:text-lg md:text-2xl tracking-wider text-white uppercase tabular-nums">
              A luta começa em: <span className="text-amber-300">{String(countdown).padStart(2, '0')}</span>
            </span>
          </div>
        </div>

        {/* VS Split Area */}
        <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
          {/* Player Side */}
          <div className="bg-gradient-to-b from-[#2f2b27] to-[#1a1816] border-2 border-zinc-900 rounded-sm p-3 flex flex-col justify-between shadow-inner">
            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-7 h-5 rounded-[2px] bg-green-600 border border-white/40 flex items-center justify-center text-[10px] font-extrabold text-yellow-300">
                  BR
                </span>
                <span className="font-display font-bold text-base md:text-lg text-white">Você</span>
              </div>
              <span className="text-xs text-amber-300 font-semibold tabular-nums">
                Vitórias: {state.totalWins}
              </span>
            </div>

            {/* 3 Team Slots */}
            <div className="grid grid-cols-3 gap-2 md:gap-3 my-1">
              {[0, 1, 2].map((slotIdx) => {
                const dino = selectedDinos[slotIdx];
                if (!dino) {
                  return (
                    <div
                      key={slotIdx}
                      className="aspect-[3/4] rounded bg-black/35 border-2 border-dashed border-zinc-600 flex items-center justify-center"
                    >
                      <span className="font-display text-4xl md:text-5xl font-bold text-zinc-600/80">
                        {slotIdx + 1}
                      </span>
                    </div>
                  );
                }
                const sp = DINO_SPECIES[dino.speciesId];
                const stats = getDinoStats(dino.speciesId, dino.level, dino.stars);
                return (
                  <button
                    key={dino.uid}
                    type="button"
                    onClick={() => onToggleDino(dino.uid)}
                    className="gold-card relative aspect-[3/4] rounded p-[3px] cursor-pointer group hover:scale-[1.03] transition-transform"
                    title="Clique para remover da equipe"
                  >
                    <div className="w-full h-full bg-gradient-to-b from-zinc-700 via-zinc-900 to-black rounded-[2px] flex flex-col items-center justify-between p-1.5 overflow-hidden">
                      <span className="self-start text-[9px] font-display font-bold text-amber-200 leading-none truncate w-full text-left">
                        {sp.name}
                      </span>
                      <DinoArtwork speciesId={dino.speciesId} stars={dino.stars} className="w-full h-[64%]" />
                      <div className="w-full flex items-center justify-between text-[10px] font-display font-bold leading-none">
                        <span className="text-zinc-200">Nv.{dino.level}</span>
                        <span className="text-amber-300 tabular-nums">{stats.ferocity}</span>
                      </div>
                    </div>
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 border border-white/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X className="w-3 h-3 text-white" />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between pt-2 border-t border-white/10">
              <span className="font-display font-bold text-sm md:text-lg tracking-wide text-orange-500 text-outline uppercase">
                Ferocidade da Equipe
              </span>
              <span className="font-display font-bold text-xl md:text-3xl text-amber-200 tabular-nums text-outline">
                {teamFerocity}
              </span>
            </div>
          </div>

          {/* Center VS Emblem */}
          <div className="flex items-center justify-center">
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full steel-plate flex items-center justify-center border-2 border-zinc-950 shadow-2xl">
              <span className="font-display font-bold text-lg md:text-2xl text-orange-400 text-outline italic">
                VS
              </span>
            </div>
          </div>

          {/* Opponent Side */}
          <div className="bg-gradient-to-b from-[#d4d8dd] to-[#9aa1aa] border-2 border-zinc-900 rounded-sm p-3 flex flex-col justify-between shadow-inner">
            <div className="flex items-center justify-between bg-gradient-to-b from-zinc-700 to-zinc-900 px-2.5 py-1.5 rounded-sm border border-black/60">
              <div className="flex items-center gap-2">
                <span className="w-7 h-5 rounded-[2px] bg-blue-800 border border-white/40 flex items-center justify-center text-[10px] font-bold text-white">
                  {opponent.countryCode}
                </span>
                <div>
                  <div className="font-display font-bold text-sm md:text-base text-white leading-none">
                    {opponent.name}
                  </div>
                  <div className="text-[10px] text-zinc-300 leading-tight">{opponent.title}</div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onChangeOpponent((opponentIndex - 1 + ARENA_OPPONENTS.length) % ARENA_OPPONENTS.length);
                  }}
                  className="p-1 bg-zinc-800 hover:bg-zinc-700 rounded border border-zinc-500 cursor-pointer"
                  aria-label="Oponente anterior"
                >
                  <ChevronLeft className="w-4 h-4 text-white" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onChangeOpponent((opponentIndex + 1) % ARENA_OPPONENTS.length);
                  }}
                  className="p-1 bg-zinc-800 hover:bg-zinc-700 rounded border border-zinc-500 cursor-pointer"
                  aria-label="Próximo oponente"
                >
                  <ChevronRight className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>

            {/* Metallic emblem with hidden enemy team */}
            <div className="flex-1 flex flex-col items-center justify-center py-3">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-b from-zinc-200 to-zinc-500 p-1.5 shadow-xl border-2 border-zinc-800">
                <PredatorEmblem className="w-full h-full" />
              </div>
              <div className="mt-2 font-display font-bold text-xs md:text-sm text-zinc-900 uppercase tracking-wide">
                {opponent.team.length} dinossauros · Ferocidade ~{oppFerocity}
              </div>
              <div className="text-[11px] font-bold text-emerald-900 mt-0.5 tabular-nums">
                Prêmio: {opponent.rewardFossils} fósseis · {opponent.rewardCoins} ouro · {opponent.rewardCash} notas
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Horizontal Scrollable Gold-Framed Dino Roster (matching screenshot 3) */}
        <div className="steel-well p-2.5 rounded-sm">
          <div className="flex items-center justify-between text-[11px] text-zinc-300 mb-1.5 px-1">
            <span>Toque em até 3 dinossauros para montar sua equipe</span>
            <span className="tabular-nums font-bold text-amber-300">{selectedDinos.length}/3 selecionados</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {state.dinos.map((dino) => {
              const sp = DINO_SPECIES[dino.speciesId];
              const stats = getDinoStats(dino.speciesId, dino.level, dino.stars);
              const isInTeam = state.arenaTeamUids.includes(dino.uid);

              return (
                <button
                  key={dino.uid}
                  type="button"
                  onClick={() => onToggleDino(dino.uid)}
                  className={`gold-card shrink-0 w-[108px] md:w-[118px] rounded p-[3px] cursor-pointer transition-all ${
                    isInTeam ? 'ring-2 ring-cyan-300 -translate-y-1' : 'opacity-90 hover:opacity-100 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="bg-gradient-to-b from-zinc-700 via-zinc-900 to-black rounded-[2px] p-1.5 flex flex-col items-center">
                    <div className="w-full flex items-center justify-between text-[9px] font-display font-bold text-amber-200 mb-0.5">
                      <span className="truncate">{sp.name}</span>
                    </div>
                    <div className="w-full h-14 flex items-center justify-center relative">
                      <DinoArtwork speciesId={dino.speciesId} stars={dino.stars} className="w-full h-14" showShadow={false} />
                      {isInTeam && (
                        <span className="absolute top-0 right-0 bg-cyan-400 text-zinc-950 font-display font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                          {state.arenaTeamUids.indexOf(dino.uid) + 1}
                        </span>
                      )}
                    </div>
                    <div className="w-full text-[9px] text-zinc-200 flex justify-between tabular-nums mt-0.5">
                      <span className="text-red-300">HP {stats.maxHp}</span>
                      <span className="text-lime-300">{stats.atkMin}-{stats.atkMax}</span>
                    </div>
                    <div className="w-full flex items-center justify-between mt-1 pt-0.5 border-t border-white/10 text-[10px] font-display font-bold tabular-nums">
                      <span className="text-zinc-300">NV.{dino.level}</span>
                      <span className="text-amber-300">{stats.ferocity}</span>
                    </div>
                    <span className="text-[9px] text-zinc-400">{CLASS_LABELS[sp.dinoClass]}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer CANCELAR & LUTAR! orange beveled buttons */}
        <div className="grid grid-cols-2 gap-3 md:gap-8 max-w-[680px] w-full mx-auto pt-1">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onCancel();
            }}
            className="steel-btn-orange py-2.5 md:py-3 font-display font-bold text-base md:text-2xl tracking-wider text-white text-outline uppercase cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={selectedDinos.length === 0}
            onClick={handleFight}
            className={`steel-btn-orange py-2.5 md:py-3 font-display font-bold text-base md:text-2xl tracking-wider text-white text-outline uppercase flex items-center justify-center gap-2 cursor-pointer ${
              selectedDinos.length === 0 ? 'opacity-45 cursor-not-allowed' : ''
            }`}
          >
            <Swords className="w-5 h-5 md:w-6 md:h-6" />
            <span>Lutar!</span>
          </button>
        </div>
      </div>
    </div>
  );
};
