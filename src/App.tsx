import { useState } from 'react';
import { ARENA_OPPONENTS } from './data/gameData';
import { useGameState } from './hooks/useGameState';
import { sound } from './services/sound';
import { ArenaOpponent, PlacementMode, ScreenView } from './types/game';
import { TopHud } from './components/TopHud';
import { ParkCanvas } from './components/ParkCanvas';
import { HarborView } from './components/HarborView';
import { ArenaLobby } from './components/ArenaLobby';
import { ArenaBattle } from './components/ArenaBattle';
import { BottomCornerControls } from './components/BottomCornerControls';
import { MarketModal } from './components/MarketModal';
import { MissionsModal } from './components/MissionsModal';
import { OptionsModal, SocialModal } from './components/OptionsAndSocial';
import { DinoArtwork, PredatorEmblem } from './components/DinoArtwork';
import { Anchor, Play, Swords, Trees } from 'lucide-react';

export default function App() {
  const game = useGameState();
  const { state, nowMs } = game;

  const [view, setView] = useState<ScreenView>('title');
  const [harborInitial, setHarborInitial] = useState<'crops' | 'meat'>('crops');
  const [selectedEntity, setSelectedEntity] = useState<{
    kind: 'dino' | 'structure' | 'obstacle';
    uid: string;
  } | null>(null);
  const [placementMode, setPlacementMode] = useState<PlacementMode | null>(null);
  const [marketOpen, setMarketOpen] = useState(false);
  const [marketTab, setMarketTab] = useState<'dinos' | 'buildings' | 'decorations' | 'roads'>('dinos');
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);

  const [opponentIndex, setOpponentIndex] = useState(0);
  const [activeOpponent, setActiveOpponent] = useState<ArenaOpponent>(ARENA_OPPONENTS[0]);
  const [battleKey, setBattleKey] = useState(0);

  const claimableMissionsCount = state.missions.filter(
    (m) => !m.claimed && m.progress >= m.target
  ).length;

  const harborReadyCount =
    (state.harbors.crops.status === 'ready' ? 1 : 0) +
    (state.harbors.meat.status === 'ready' ? 1 : 0);

  const openMarket = (tab: typeof marketTab = 'dinos') => {
    setMarketTab(tab);
    setMarketOpen(true);
  };

  const handlePlaceAt = (x: number, y: number) => {
    if (!placementMode) return;
    const ok =
      placementMode.kind === 'dino'
        ? game.placeDino(placementMode.itemId as Parameters<typeof game.placeDino>[0], x, y)
        : game.placeStructure(placementMode.itemId, x, y);
    if (ok) {
      // Allow placing multiple roads smoothly; exit placement mode for dinos/buildings
      if (placementMode.kind !== 'structure' || placementMode.itemId !== 'road_stone') {
        setPlacementMode(null);
      }
    }
  };

  const handleStartBattle = (opponent: ArenaOpponent) => {
    setActiveOpponent(opponent);
    setBattleKey((k) => k + 1);
    setView('arena_battle');
  };

  const handleNavigate = (next: ScreenView) => {
    setSelectedEntity(null);
    setPlacementMode(null);
    setView(next);
  };

  // === TITLE SCREEN (compact, dramatic jungle/steel entry matching the 4 screenshots) ===
  if (view === 'title') {
    return (
      <div
        className="relative w-full h-full flex flex-col items-center justify-center p-4 overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, #3c7014 0%, #1d3c0b 52%, #0a1705 92%)',
        }}
      >
        {/* Dramatic subtle rays */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, rgba(251,191,36,0.22) 0%, transparent 62%)',
          }}
        />

        {/* Hero Dinosaurs Framing */}
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-end justify-between px-4 md:px-14 opacity-90">
          <DinoArtwork speciesId="trex" stars={3} className="w-40 h-32 sm:w-64 sm:h-48 md:w-80 md:h-64 -mb-4" />
          <DinoArtwork speciesId="triceratops" stars={2} flip className="w-36 h-28 sm:w-56 sm:h-44 md:w-72 md:h-56 -mb-3" />
        </div>

        {/* Center Steel Title Emblem */}
        <div className="relative z-10 steel-plate max-w-[520px] w-full p-6 md:p-8 flex flex-col items-center text-center">
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-b from-zinc-200 to-zinc-600 p-1.5 border-2 border-zinc-950 shadow-2xl mb-3">
            <PredatorEmblem className="w-full h-full" />
          </div>

          <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl tracking-wide text-amber-300 text-outline uppercase leading-none">
            Isla Jurássica
          </h1>
          <p className="text-xs sm:text-sm text-zinc-200 mt-2 max-w-sm">
            Construa seu parque na selva, administre os portos de suprimentos e enfrente rivais na Arena de Contenção.
          </p>

          <div className="flex items-center gap-4 text-[11px] text-amber-200 font-display uppercase tracking-wider mt-4 mb-5">
            <span className="flex items-center gap-1"><Trees className="w-4 h-4 text-lime-400" /> Parque</span>
            <span>·</span>
            <span className="flex items-center gap-1"><Anchor className="w-4 h-4 text-sky-400" /> Porto</span>
            <span>·</span>
            <span className="flex items-center gap-1"><Swords className="w-4 h-4 text-red-400" /> Arena VS</span>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.unlock();
              sound.playRoar(0.92);
              setView('park');
            }}
            className="steel-btn-orange w-full max-w-[280px] py-3.5 px-6 font-display font-bold text-xl md:text-2xl tracking-wider text-white text-outline uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-6 h-6 fill-white" />
            <span>Jogar</span>
          </button>

          {state.dinos.length > 0 && (
            <span className="text-[11px] text-zinc-300 mt-3 tabular-nums">
              Progresso salvo · Nível {state.level} · {state.dinos.length} dinossauros
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0d180a]">
      {/* Top Brushed-Steel HUD */}
      <TopHud
        state={state}
        view={view}
        onQuickHarbor={(tab) => {
          sound.playClick();
          setHarborInitial(tab);
          handleNavigate('harbor');
        }}
        onQuickMarket={() => openMarket('dinos')}
      />

      {/* Main Active Scene */}
      {view === 'park' && (
        <ParkCanvas
          state={state}
          nowMs={nowMs}
          selectedEntity={selectedEntity}
          onSelectEntity={setSelectedEntity}
          placementMode={placementMode}
          onCancelPlacement={() => setPlacementMode(null)}
          onPlaceAt={handlePlaceAt}
          onCollectDino={game.collectDinoCoins}
          onCollectStructure={game.collectStructureCoins}
          onFeedDino={game.feedDino}
          onEvolveDino={game.evolveInstant}
          onClearObstacle={game.clearObstacle}
          onSellDino={game.sellDino}
          onHatchEgg={game.hatchEgg}
        />
      )}

      {view === 'harbor' && (
        <HarborView
          state={state}
          nowMs={nowMs}
          initialHarbor={harborInitial}
          onStartHarbor={game.startHarbor}
          onCollectHarbor={game.collectHarbor}
          onUpgradeHarbor={game.upgradeHarbor}
          onInstantFinish={game.instantFinishHarbor}
          onOpenMarket={() => openMarket('dinos')}
        />
      )}

      {view === 'arena_lobby' && (
        <ArenaLobby
          state={state}
          opponentIndex={opponentIndex}
          onChangeOpponent={setOpponentIndex}
          onToggleDino={game.toggleArenaTeamDino}
          onCancel={() => handleNavigate('park')}
          onStartBattle={handleStartBattle}
        />
      )}

      {view === 'arena_battle' && (
        <ArenaBattle
          key={battleKey}
          state={state}
          opponent={activeOpponent}
          onFinish={(won, uids) => game.recordBattleResult(won, activeOpponent, uids)}
          onRematch={() => {
            sound.playRoar(0.9);
            setBattleKey((k) => k + 1);
          }}
          onExit={() => handleNavigate('arena_lobby')}
        />
      )}

      {/* Corner Controls & Navigation (Missões / Red Predator Hub / 4 Steel Dock Buttons) */}
      <BottomCornerControls
        view={view}
        claimableMissionsCount={claimableMissionsCount}
        harborReadyCount={harborReadyCount}
        onNavigate={handleNavigate}
        onOpenOptions={() => setOptionsOpen(true)}
        onOpenMarket={() => openMarket('dinos')}
        onOpenSocial={() => setSocialOpen(true)}
        onQuickRoad={() => {
          setSelectedEntity(null);
          setPlacementMode({ kind: 'structure', itemId: 'road_stone' });
        }}
        onOpenMissions={() => setMissionsOpen(true)}
      />

      {/* Brushed-Steel Modals */}
      <MarketModal
        state={state}
        isOpen={marketOpen}
        initialTab={marketTab}
        onClose={() => setMarketOpen(false)}
        onStartPlacement={(mode) => {
          setSelectedEntity(null);
          setView('park');
          setPlacementMode(mode);
        }}
      />

      <MissionsModal
        state={state}
        isOpen={missionsOpen}
        onClose={() => setMissionsOpen(false)}
        onClaim={game.claimMission}
      />

      <OptionsModal
        state={state}
        isOpen={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        onToggleSound={game.toggleSound}
        onResetGame={game.resetGame}
      />

      <SocialModal
        state={state}
        isOpen={socialOpen}
        onClose={() => setSocialOpen(false)}
        onVisit={game.visitNeighbor}
      />

      {/* Floating Toast Messages */}
      <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-1.5 pointer-events-none">
        {game.toasts.map((t) => (
          <div
            key={t.id}
            className="steel-plate px-4 py-1.5 font-display font-bold text-xs sm:text-sm tracking-wide text-white text-outline shadow-2xl whitespace-nowrap"
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
