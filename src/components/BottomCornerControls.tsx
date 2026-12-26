import React, { useState } from 'react';
import { Anchor, ClipboardCheck, Home, Settings, ShoppingCart, Swords, Trees, Users } from 'lucide-react';
import { ScreenView } from '../types/game';
import { PredatorEmblem } from './DinoArtwork';
import { sound } from '../services/sound';

interface BottomCornerControlsProps {
  view: ScreenView;
  claimableMissionsCount: number;
  harborReadyCount: number;
  onNavigate: (view: ScreenView) => void;
  onOpenOptions: () => void;
  onOpenMarket: () => void;
  onOpenSocial: () => void;
  onQuickRoad: () => void;
  onOpenMissions: () => void;
}

export const BottomCornerControls: React.FC<BottomCornerControlsProps> = ({
  view,
  claimableMissionsCount,
  harborReadyCount,
  onNavigate,
  onOpenOptions,
  onOpenMarket,
  onOpenSocial,
  onQuickRoad,
  onOpenMissions,
}) => {
  const [hubOpen, setHubOpen] = useState(false);

  if (view === 'arena_battle' || view === 'arena_lobby' || view === 'title') {
    return null;
  }

  return (
    <>
      {/* Left Floating MISSÕES Clipboard Button (exact reference from screenshot 2!) */}
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onOpenMissions();
        }}
        className="fixed top-16 left-2 md:top-20 md:left-4 z-30 steel-btn p-1 w-[62px] md:w-[70px] cursor-pointer"
        title="Missões"
      >
        <div className="steel-btn-inner py-1.5 flex flex-col items-center justify-center gap-0.5 relative">
          <ClipboardCheck className="w-6 h-6 md:w-7 md:h-7 text-zinc-100" />
          <span className="font-display font-bold text-[10px] text-white uppercase leading-none">
            Missões
          </span>
          {claimableMissionsCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-zinc-950 font-display font-bold text-[10px] w-5 h-5 rounded-full border border-black flex items-center justify-center shadow">
              {claimableMissionsCount}
            </span>
          )}
        </div>
      </button>

      {/* Bottom-Left Iconic Red Predator Emblem Hub Switcher (screenshots 1 & 2!) */}
      <div className="fixed bottom-2 left-2 md:bottom-4 md:left-4 z-30 flex items-end gap-2">
        <div className="relative">
          {/* Expandable quick mode switcher above emblem */}
          {hubOpen && (
            <div className="absolute bottom-full left-0 mb-2 flex flex-col gap-1.5 w-[150px]">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setHubOpen(false);
                  onNavigate('park');
                }}
                className={`steel-btn px-3 py-2 flex items-center gap-2 text-xs font-display font-bold uppercase text-white cursor-pointer ${
                  view === 'park' ? 'ring-2 ring-lime-400' : ''
                }`}
              >
                <Trees className="w-4 h-4 text-lime-300" />
                <span>Parque</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setHubOpen(false);
                  onNavigate('harbor');
                }}
                className={`steel-btn px-3 py-2 flex items-center justify-between gap-2 text-xs font-display font-bold uppercase text-white cursor-pointer ${
                  view === 'harbor' ? 'ring-2 ring-sky-400' : ''
                }`}
              >
                <span className="flex items-center gap-2">
                  <Anchor className="w-4 h-4 text-sky-300" />
                  Porto
                </span>
                {harborReadyCount > 0 && (
                  <span className="bg-lime-400 text-zinc-950 rounded-full px-1.5 text-[10px] tabular-nums">
                    {harborReadyCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playRoar(0.95);
                  setHubOpen(false);
                  onNavigate('arena_lobby');
                }}
                className="steel-btn-red px-3 py-2 flex items-center gap-2 text-xs font-display font-bold uppercase text-white cursor-pointer"
              >
                <Swords className="w-4 h-4 text-amber-200" />
                <span>Arena VS</span>
              </button>
            </div>
          )}

          {/* Classic Vertical Threat Meter + Circular Red Predator Emblem */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setHubOpen((v) => !v);
            }}
            className="flex items-center steel-plate p-1.5 pr-2 gap-1.5 rounded-full cursor-pointer hover:brightness-110 active:scale-95 transition-all"
            title="Alternar entre Parque, Porto e Arena"
          >
            {/* Vertical hazard bar */}
            <div className="steel-well w-2.5 h-12 md:h-14 rounded-sm overflow-hidden flex flex-col justify-end p-[1px]">
              <div
                className="w-full bg-gradient-to-t from-red-700 via-red-500 to-amber-400 transition-all"
                style={{ height: harborReadyCount > 0 || claimableMissionsCount > 0 ? '92%' : '58%' }}
              />
            </div>
            <PredatorEmblem className="w-12 h-12 md:w-14 md:h-14 shrink-0" />
          </button>
        </div>

        {/* Fast visible pills/buttons for Harbor & Arena right next to emblem for instant discovery */}
        <div className="hidden sm:flex items-center gap-1.5 pb-1">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onNavigate(view === 'harbor' ? 'park' : 'harbor');
            }}
            className="steel-btn px-3 py-2 flex items-center gap-1.5 text-xs font-display font-bold uppercase text-white cursor-pointer relative"
          >
            {view === 'harbor' ? (
              <>
                <Home className="w-4 h-4 text-lime-300" />
                <span>Parque</span>
              </>
            ) : (
              <>
                <Anchor className="w-4 h-4 text-sky-300" />
                <span>Porto</span>
                {harborReadyCount > 0 && (
                  <span className="bg-lime-400 text-zinc-950 font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {harborReadyCount}
                  </span>
                )}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playRoar(0.95);
              onNavigate('arena_lobby');
            }}
            className="steel-btn-orange px-3 py-2 flex items-center gap-1.5 text-xs font-display font-bold uppercase text-white text-outline cursor-pointer"
          >
            <Swords className="w-4 h-4" />
            <span>Arena</span>
          </button>
        </div>
      </div>

      {/* Bottom-Right Iconic 4 Brushed-Steel Buttons (screenshot 1: OPÇÕES / MERCADO / SOCIAL / ESTRADAS) */}
      {view === 'park' && (
        <div className="fixed bottom-2 right-2 md:bottom-4 md:right-4 z-30 flex items-center gap-1.5 md:gap-2">
          <DockBtn icon={<Settings className="w-5 h-5 md:w-6 md:h-6" />} label="Opções" onClick={onOpenOptions} />
          <DockBtn icon={<ShoppingCart className="w-5 h-5 md:w-6 md:h-6" />} label="Mercado" onClick={onOpenMarket} />
          <DockBtn icon={<Users className="w-5 h-5 md:w-6 md:h-6" />} label="Social" onClick={onOpenSocial} />
          <DockBtn
            icon={
              <svg viewBox="0 0 32 24" className="w-6 h-5 md:w-7 md:h-6">
                <path d="M4,16 L8,9 L22,9 L26,15 L29,16 L29,20 L3,20 Z" fill="#e4e4e7" stroke="#18181b" strokeWidth="1.5" />
                <circle cx="9" cy="20" r="3" fill="#18181b" stroke="#e4e4e7" strokeWidth="1" />
                <circle cx="23" cy="20" r="3" fill="#18181b" stroke="#e4e4e7" strokeWidth="1" />
              </svg>
            }
            label="Estradas"
            onClick={onQuickRoad}
          />
        </div>
      )}
    </>
  );
};

const DockBtn: React.FC<{ icon: React.ReactNode; label: string; onClick: () => void }> = ({
  icon,
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={() => {
      sound.playClick();
      onClick();
    }}
    className="steel-btn p-1 w-[58px] sm:w-[68px] md:w-[76px] cursor-pointer"
  >
    <div className="steel-btn-inner py-1.5 md:py-2 flex flex-col items-center justify-center gap-0.5 text-zinc-100">
      {icon}
      <span className="font-display font-bold text-[10px] md:text-[11px] uppercase leading-none tracking-wide">
        {label}
      </span>
    </div>
  </button>
);
