import React from 'react';
import { GameState, ScreenView } from '../types/game';
import { CashIcon, CoinsIcon, FossilIcon, LeafIcon, MeatIcon } from './DinoArtwork';

interface TopHudProps {
  state: GameState;
  view: ScreenView;
  onQuickHarbor: (tab: 'crops' | 'meat') => void;
  onQuickMarket: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({ state, view, onQuickHarbor, onQuickMarket }) => {
  const xpPct = Math.max(4, Math.min(100, Math.round((state.xp / state.nextLevelXp) * 100)));

  if (view === 'arena_battle') {
    return null; // ArenaBattle renders its own specialized HP + Fossil + Cash top bar
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-30 pointer-events-none px-2 pt-2 md:px-4 md:pt-3">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-1.5 md:gap-3">
        {/* LVL badge + Hazard XP bar */}
        <div className="pointer-events-auto steel-plate flex items-center gap-1.5 px-2.5 py-1 md:px-3 md:py-1.5 shrink-0">
          <span className="font-display font-bold text-xs md:text-base tracking-wider text-white text-outline">
            LVL
          </span>
          <div className="w-7 h-7 md:w-9 md:h-9 rounded-full bg-gradient-to-b from-zinc-700 to-zinc-950 border-2 border-zinc-300/80 shadow-inner flex items-center justify-center shrink-0">
            <span className="font-display font-bold text-sm md:text-lg text-white tabular-nums leading-none">
              {state.level}
            </span>
          </div>
          <div className="steel-well w-16 sm:w-24 md:w-32 h-3.5 md:h-4 rounded-sm overflow-hidden p-[2px]">
            <div
              className="hazard-stripe h-full transition-all duration-300 rounded-[1px]"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>

        {/* Resource Plates */}
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 md:gap-3 overflow-x-auto no-scrollbar">
          {view === 'arena_lobby' ? (
            <>
              <ResourcePlate icon={<FossilIcon className="w-5 h-5 md:w-6 md:h-6" />} value={state.fossils} title="Fósseis / Dentes" />
              <ResourcePlate icon={<CoinsIcon className="w-5 h-5 md:w-6 md:h-6" />} value={state.coins} title="Ouro" onClick={onQuickMarket} />
              <ResourcePlate icon={<CashIcon className="w-5 h-5 md:w-6 md:h-6" />} value={state.cash} title="Notas" onClick={onQuickMarket} />
            </>
          ) : (
            <>
              <ResourcePlate
                icon={<LeafIcon className="w-4 h-4 md:w-6 md:h-6" />}
                value={state.crops}
                title="Folhas (Herbívoros) — Ir ao Porto"
                onClick={() => onQuickHarbor('crops')}
              />
              <ResourcePlate
                icon={<MeatIcon className="w-4 h-4 md:w-6 md:h-6" />}
                value={state.meat}
                title="Carne (Carnívoros) — Ir ao Porto"
                onClick={() => onQuickHarbor('meat')}
              />
              <ResourcePlate
                icon={<CoinsIcon className="w-4 h-4 md:w-6 md:h-6" />}
                value={state.coins}
                title="Moedas de Ouro"
                onClick={onQuickMarket}
              />
              <ResourcePlate
                icon={<CashIcon className="w-4 h-4 md:w-6 md:h-6" />}
                value={state.cash}
                title="Notas"
                onClick={onQuickMarket}
              />
            </>
          )}
        </div>
      </div>
    </header>
  );
};

interface ResourcePlateProps {
  icon: React.ReactNode;
  value: number;
  title: string;
  onClick?: () => void;
}

const ResourcePlate: React.FC<ResourcePlateProps> = ({ icon, value, title, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="steel-plate-sm flex items-center gap-1 md:gap-2 px-2.5 sm:px-3.5 md:px-4 py-1 md:py-1.5 min-w-[66px] sm:min-w-[86px] md:min-w-[116px] justify-between cursor-pointer hover:brightness-110 active:translate-y-0.5 transition-all shrink-0"
  >
    <span className="shrink-0 drop-shadow">{icon}</span>
    <span className="steel-well px-1.5 sm:px-2 py-0.5 rounded-[3px] font-display font-bold text-xs sm:text-sm md:text-base text-white tabular-nums tracking-wide min-w-[36px] sm:min-w-[52px] text-right leading-none">
      {value.toLocaleString('pt-BR')}
    </span>
  </button>
);
