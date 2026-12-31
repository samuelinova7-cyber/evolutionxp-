import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Flame,
  History,
  Maximize2,
  Plus,
  RefreshCw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { playClickSound, unlockAudio } from '../lib/audio';
import {
  getMetaphysicsStats,
  METAPHYSICS_CYCLE_BONUS_XP,
  METAPHYSICS_CYCLE_DAYS,
  METAPHYSICS_PRIMARY_GOAL,
  METAPHYSICS_XP_PER_DAY,
  type MetaphysicsState,
  type MetaphysicsViewMode,
  PILLAR_VIDEOS,
} from '../lib/evolution';

interface MetaphysicsSectionProps {
  metaphysics: MetaphysicsState;
  totalMetaphysicsXp: number;
  soundEnabled: boolean;
  onLogDay: () => void;
  onResetCycle: () => void;
  onChangeViewMode: (mode: MetaphysicsViewMode) => void;
}

const VIEW_MODES: { id: MetaphysicsViewMode; label: string }[] = [
  { id: 'hybrid', label: 'Híbrido (Padrão)' },
  { id: 'aura', label: 'Aura 9:16' },
  { id: 'lab', label: 'Lab Bioenergético' },
];

const CYCLE_MILESTONES = [
  { days: 33, label: 'Ciclo 1 · Despertar & Fundação' },
  { days: 66, label: 'Ciclo 2 · Ascensão & Canalização' },
  { days: 99, label: 'Ciclo 3 · Maestria da Kundalini' },
];

function formatDatePt(dateKey: string | null): string {
  if (!dateKey) return 'Ainda não iniciado';
  const [y, m, d] = dateKey.split('-');
  return d && m && y ? `${d}/${m}/${y}` : dateKey;
}

export function MetaphysicsSection({
  metaphysics,
  totalMetaphysicsXp,
  soundEnabled,
  onLogDay,
  onResetCycle,
  onChangeViewMode,
}: MetaphysicsSectionProps) {
  const stats = getMetaphysicsStats(metaphysics);
  const viewMode = metaphysics.viewMode ?? 'hybrid';

  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmStep, setConfirmStep] = useState<0 | 1 | 2>(0);
  const [expandedLab, setExpandedLab] = useState(false);
  const [selectedChakraId, setSelectedChakraId] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);

  const auraStrength = stats.auraIntensity; // 0..1
  const auraBoxShadow =
    stats.days >= 99
      ? '0 0 54px rgba(168, 85, 247, 0.55), 0 0 38px rgba(0, 255, 136, 0.45), 0 0 22px rgba(250, 204, 21, 0.35)'
      : stats.days >= 66
        ? '0 0 46px rgba(56, 189, 248, 0.45), 0 0 30px rgba(0, 255, 136, 0.42)'
        : stats.days >= 33
          ? '0 0 38px rgba(250, 204, 21, 0.38), 0 0 26px rgba(0, 255, 136, 0.36)'
          : `0 0 ${Math.round(18 + auraStrength * 20)}px rgba(0, 255, 136, ${(0.22 + auraStrength * 0.25).toFixed(2)})`;

  const auraBorderColor =
    stats.days >= 99
      ? 'rgba(168, 85, 247, 0.72)'
      : stats.days >= 66
        ? 'rgba(56, 189, 248, 0.65)'
        : stats.days >= 33
          ? 'rgba(250, 204, 21, 0.6)'
          : 'rgba(52, 211, 153, 0.45)';

  const handleLogClick = () => {
    setPulseKey((k) => k + 1);
    onLogDay();
  };

  const handleRequestReset = () => {
    if (stats.days <= 0) return;
    unlockAudio();
    playClickSound(soundEnabled);
    setConfirmStep(1);
  };

  const handleConfirmFinalReset = () => {
    setConfirmStep(0);
    onResetCycle();
  };

  const renderAuraCard = (prominent = false) => (
    <div className="flex flex-col items-center">
      <div
        className={`relative w-full overflow-hidden rounded-3xl transition-all duration-700 ${
          prominent ? 'max-w-[390px]' : 'max-w-[340px]'
        } aspect-[9/16] bg-[#050706]`}
        style={{
          border: `1.5px solid ${auraBorderColor}`,
          boxShadow: auraBoxShadow,
        }}
      >
        {/* Subtle pulsing outer aura wash */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 mix-blend-screen transition-opacity duration-700"
          style={{
            background:
              stats.days >= 66
                ? 'radial-gradient(ellipse 68% 72% at 50% 50%, rgba(168,85,247,0.22) 0%, rgba(0,255,136,0.12) 50%, transparent 78%)'
                : 'radial-gradient(ellipse 68% 72% at 50% 50%, rgba(0,255,136,0.2) 0%, rgba(16,185,129,0.08) 52%, transparent 78%)',
            opacity: 0.45 + auraStrength * 0.5,
          }}
        />

        <video
          src={PILLAR_VIDEOS.metaphysicsAura}
          autoPlay
          loop
          muted
          playsInline
          aria-label="Corpo energético com os 7 chakras"
          className="h-full w-full object-cover"
        />

        {/* Bottom luminous status ribbon */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 p-4"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(5,7,6,0.72) 48%, rgba(5,7,6,0.94) 100%)',
          }}
        >
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#34D399]">
                Ciclo {stats.cycle.cycleNumber} · {stats.kundaliniStatus}
              </p>
              <p className="font-display text-lg font-extrabold text-[#F4F7F4] leading-tight">
                {stats.cycle.title}
              </p>
            </div>
            <div className="text-right font-mono-num">
              <p
                className="text-xl font-extrabold text-[#00FF88] leading-none"
                style={{ textShadow: '0 0 12px rgba(0,255,136,0.65)' }}
              >
                {stats.vibrationalHz} Hz
              </p>
              <p className="text-[10px] text-[#A3B3A9] mt-0.5">
                {stats.unlockedChakrasCount}/7 chakras
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEvolutionPanel = () => (
    <div className="space-y-6">
      {/* Main Counter & Dual Progress Bars */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="text-xs font-mono-num text-[#34D399] font-semibold">
              Retenção Seminal &amp; Ativação da Kundalini
            </p>
            <div
              key={pulseKey}
              className={`mt-1 flex items-baseline gap-2.5 ${pulseKey > 0 ? 'animate-evo-rep-pop' : ''}`}
            >
              <span
                className="font-display font-mono-num text-5xl sm:text-6xl font-extrabold text-[#F4F7F4] leading-none"
                style={{ textShadow: '0 0 24px rgba(0,255,136,0.28)' }}
              >
                Dia {stats.days}
              </span>
              <span className="font-mono-num text-lg sm:text-xl font-medium text-[#A3B3A9]">
                de {stats.days <= METAPHYSICS_PRIMARY_GOAL ? METAPHYSICS_PRIMARY_GOAL : stats.nextMilestone}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#A3B3A9]">
              <strong className="text-[#F4F7F4]">{stats.cycle.title}</strong> · {stats.cycle.subtitle}
            </p>
          </div>

          <div className="text-left sm:text-right font-mono-num">
            <p
              className="text-xl font-bold text-[#FEF08A]"
              style={{ textShadow: '0 0 14px rgba(250,204,21,0.35)' }}
            >
              +{totalMetaphysicsXp} XP
            </p>
            <p className="text-xs text-[#A3B3A9]">
              +{METAPHYSICS_XP_PER_DAY}/dia · +{METAPHYSICS_CYCLE_BONUS_XP} marco
            </p>
          </div>
        </div>

        {/* Main 99-Day Goal Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#A3B3A9]">Meta principal (99 dias)</span>
            <span className="font-mono-num font-bold text-[#00FF88]">
              {stats.overall99Percent}%
            </span>
          </div>
          <div className="evo-progress-track h-3 w-full overflow-hidden rounded-full">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                stats.days >= 99 ? 'evo-xp-bar-fill' : stats.days > 0 ? 'evo-neon-bar-glow' : ''
              }`}
              style={{
                background:
                  stats.days >= 99
                    ? undefined
                    : 'linear-gradient(90deg, #EF4444 0%, #FACC15 35%, #10B981 65%, #A855F7 100%)',
                transform: `scaleX(${stats.overall99Percent / 100})`,
              }}
            />
          </div>
        </div>

        {/* Current 33-Day Cycle Sub-bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#A3B3A9]">
              Ciclo {stats.cycle.cycleNumber} ({stats.cycle.rangeStart}–{stats.cycle.rangeEnd})
            </span>
            <span className="font-mono-num font-semibold text-[#F4F7F4]">
              {stats.dayInCycle}/{METAPHYSICS_CYCLE_DAYS} dias ({stats.cyclePercent}%)
            </span>
          </div>
          <div className="evo-progress-track h-2 w-full overflow-hidden rounded-full">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${stats.cyclePercent / 100})`,
              }}
            />
          </div>
        </div>

        {/* Cycle Milestones Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          {CYCLE_MILESTONES.map((m) => {
            const unlocked = stats.days >= m.days;
            return (
              <div
                key={m.days}
                className={`glass-subtile rounded-xl px-3 py-2.5 flex items-center justify-between gap-2 ${
                  unlocked ? 'border-[#FACC15]/55 text-[#FEF08A]' : 'text-[#A3B3A9]'
                }`}
              >
                <span className="truncate font-medium">{m.label.split(' · ')[1]}</span>
                <span className="font-mono-num font-bold shrink-0">{m.days}d</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Primary Action Buttons (NO automatic midnight reset!) */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleLogClick}
          className="btn-glow-primary flex-1 min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl px-5 text-sm sm:text-base font-extrabold"
        >
          <Plus className="h-5 w-5 stroke-[2.6]" aria-hidden="true" />
          <span>Registrar Dia +1</span>
          <span className="font-mono-num text-xs font-bold opacity-85">
            (+{METAPHYSICS_XP_PER_DAY} XP)
          </span>
        </button>

        <button
          type="button"
          disabled={stats.days <= 0}
          onClick={handleRequestReset}
          className="glass-interactive min-h-[52px] inline-flex items-center justify-center gap-2 rounded-xl border border-[#34D399]/30 px-4 text-xs sm:text-sm font-semibold text-[#A3B3A9] hover:text-[#FF6B6B] hover:border-[#FF6B6B]/50 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap transition-colors"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Reiniciar Ciclo</span>
        </button>
      </div>

      {/* Double-Confirmation Inline Reset Box */}
      {confirmStep > 0 && (
        <div className="rounded-2xl border border-[#FF5C5C]/45 bg-[#200909]/80 p-4 space-y-3 animate-evo-fade-up">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#FECACA]">
            <AlertTriangle className="h-4 w-4 text-[#FF6B6B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              {confirmStep === 1 ? (
                <p>
                  Deseja arquivar os <strong>{stats.days} dias atuais</strong> no Histórico de Ciclos
                  e reiniciar o contador para o Dia 0? Seu XP e nível permanecerão intactos.
                </p>
              ) : (
                <p>
                  <strong>Confirmação final:</strong> ao confirmar agora, o ciclo atual será salvo
                  no histórico e a contagem voltará para 0.
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmStep(0)}
              className="btn-glow-secondary min-h-[40px] rounded-xl px-4 text-xs font-semibold text-[#A3B3A9]"
            >
              Cancelar
            </button>
            {confirmStep === 1 ? (
              <button
                type="button"
                onClick={() => {
                  playClickSound(soundEnabled);
                  setConfirmStep(2);
                }}
                className="min-h-[40px] rounded-xl border border-[#FF6B6B]/60 bg-[#FF2929]/25 px-4 text-xs font-bold text-[#FECACA] hover:bg-[#FF2929]/40 transition-colors"
              >
                Sim, continuar
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirmFinalReset}
                className="min-h-[40px] rounded-xl border border-[#FF6B6B] bg-[#FF2929] px-4 text-xs font-bold text-white shadow-[0_0_20px_rgba(255,41,41,0.5)] hover:brightness-110 transition-all"
              >
                Confirmar e salvar no histórico
              </button>
            )}
          </div>
        </div>
      )}

      {/* Key Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
        <div className="glass-info rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[#A3B3A9]">
            <Trophy className="h-3.5 w-3.5 text-[#FACC15]" aria-hidden="true" />
            <span>Melhor recorde</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-bold text-[#F4F7F4]">
            {stats.bestStreak} <span className="text-xs font-medium text-[#A3B3A9]">dias</span>
          </p>
        </div>
        <div className="glass-info rounded-2xl p-4">
          <div className="flex items-center gap-1.5 text-[#A3B3A9]">
            <Flame className="h-3.5 w-3.5 text-[#00FF88]" aria-hidden="true" />
            <span>Próximo marco</span>
          </div>
          <p className="mt-1.5 font-mono-num text-xl font-bold text-[#00FF88]">
            {stats.nextMilestone}{' '}
            <span className="text-xs font-medium text-[#A3B3A9]">dias</span>
          </p>
        </div>
        <div className="glass-info rounded-2xl p-4 col-span-2 sm:col-span-1">
          <p className="text-[#A3B3A9]">Data de início</p>
          <p className="mt-1.5 font-mono-num text-base font-bold text-[#F4F7F4]">
            {formatDatePt(metaphysics.startDate)}
          </p>
          <p className="text-[10px] text-[#34D399]/80 mt-0.5">Não zera à meia-noite</p>
        </div>
      </div>

      {/* 7 Chakras Progressive Illumination */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-display text-sm font-bold text-[#F4F7F4]">
            Ativação dos 7 chakras ({stats.unlockedChakrasCount}/7)
          </span>
          <span className="font-mono-num text-[#A3B3A9]">396 Hz → 963 Hz</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {stats.chakras.map((chakra) => {
            const isSelected = selectedChakraId === chakra.id;
            const litPct = Math.round(chakra.activation * 100);
            return (
              <button
                key={chakra.id}
                type="button"
                onClick={() => {
                  unlockAudio();
                  playClickSound(soundEnabled);
                  setSelectedChakraId(isSelected ? null : chakra.id);
                }}
                className={`text-left rounded-xl border p-3 transition-all duration-300 ${
                  chakra.isUnlocked
                    ? 'bg-[#0a1410]/80'
                    : 'bg-[#050a08]/55 opacity-70 hover:opacity-95'
                }`}
                style={{
                  borderColor: chakra.isUnlocked
                    ? `${chakra.color}90`
                    : 'rgba(52, 211, 153, 0.16)',
                  boxShadow: chakra.isFull
                    ? `0 0 18px ${chakra.glow}`
                    : chakra.isUnlocked
                      ? `0 0 10px ${chakra.glow}`
                      : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="h-3 w-3 rounded-full shrink-0 transition-all"
                      style={{
                        backgroundColor: chakra.color,
                        boxShadow: chakra.isUnlocked ? `0 0 12px ${chakra.color}` : undefined,
                        opacity: chakra.isUnlocked ? 1 : 0.32,
                      }}
                    />
                    <span className="text-xs font-bold text-[#F4F7F4] truncate">
                      {chakra.name}{' '}
                      <span className="font-normal text-[#A3B3A9]">· {chakra.hz} Hz</span>
                    </span>
                  </div>
                  <span
                    className="font-mono-num text-[11px] font-bold shrink-0"
                    style={{ color: chakra.isUnlocked ? chakra.color : '#A3B3A9' }}
                  >
                    {litPct}%
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${litPct}%`,
                      backgroundColor: chakra.color,
                      boxShadow: chakra.isUnlocked ? `0 0 8px ${chakra.color}` : undefined,
                    }}
                  />
                </div>

                {(isSelected || chakra.isFull) && (
                  <p className="mt-1.5 text-[11px] text-[#A3B3A9]">
                    {chakra.sanskrit} · {chakra.focus}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderBioenergeticsLab = (fullWidth = false) => (
    <section
      aria-labelledby="bioenergetics-lab-heading"
      className="glass-panel-strong rounded-3xl overflow-hidden border border-[#34D399]/38 shadow-[0_0_34px_rgba(0,255,136,0.16)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#34D399]/18">
        <div>
          <p className="font-mono-num text-[10px] uppercase tracking-[0.18em] text-[#34D399]">
            Human Bioenergetics Lab · HUD em tempo real
          </p>
          <h2
            id="bioenergetics-lab-heading"
            className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]"
          >
            Painel de Energia Oculta
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            unlockAudio();
            playClickSound(soundEnabled);
            setExpandedLab(true);
          }}
          className="btn-glow-secondary min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#00FF88]"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ampliar HUD</span>
        </button>
      </div>

      {/* 16:9 Bioenergetics Video with Real-Time HTML/CSS Telemetry Overlay */}
      <div className={`relative w-full aspect-video bg-[#050706] ${fullWidth ? '' : ''}`}>
        <video
          src={PILLAR_VIDEOS.metaphysicsLab}
          autoPlay
          loop
          muted
          playsInline
          aria-label="Painel de Bioenergética Humana"
          className="h-full w-full object-cover opacity-85"
        />

        {/* Subtle dark scrim for guaranteed telemetry legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,7,6,0.72) 0%, rgba(5,7,6,0.18) 38%, rgba(5,7,6,0.22) 62%, rgba(5,7,6,0.88) 100%)',
          }}
        />

        {/* Top-left & top-right live HUD indicators */}
        <div className="absolute inset-x-3 sm:inset-x-5 top-3 sm:top-5 flex flex-wrap items-start justify-between gap-2.5">
          <div className="rounded-xl border border-[#34D399]/35 bg-[#050906]/78 backdrop-blur-md px-3.5 py-2">
            <p className="font-mono-num text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-[#A3B3A9]">
              Frequência Vibracional
            </p>
            <p
              className={`font-mono-num text-lg sm:text-2xl font-extrabold leading-tight ${
                stats.is528Highlight ? 'text-[#FEF08A]' : 'text-[#00FF88]'
              }`}
              style={{
                textShadow: stats.is528Highlight
                  ? '0 0 14px rgba(250,204,21,0.65)'
                  : '0 0 14px rgba(0,255,136,0.6)',
              }}
            >
              {stats.vibrationalHz} Hz{' '}
              {stats.is528Highlight && (
                <span className="text-[10px] font-bold text-[#FACC15]">· 528Hz Zona</span>
              )}
            </p>
          </div>

          <div className="rounded-xl border border-[#34D399]/35 bg-[#050906]/78 backdrop-blur-md px-3.5 py-2 text-right">
            <p className="font-mono-num text-[9px] sm:text-[10px] uppercase tracking-[0.16em] text-[#A3B3A9]">
              Status Kundalini
            </p>
            <p className="font-display text-sm sm:text-lg font-extrabold text-[#00FF88] inline-flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              <span>{stats.kundaliniStatus}</span>
            </p>
          </div>
        </div>

        {/* Bottom live HUD bar: Energia %, Coerência %, and 7-chakra dots */}
        <div className="absolute inset-x-3 sm:inset-x-5 bottom-3 sm:bottom-5 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
          <div className="rounded-xl border border-[#34D399]/30 bg-[#050906]/80 backdrop-blur-md px-3 py-2">
            <p className="font-mono-num text-[9px] sm:text-[10px] uppercase text-[#A3B3A9]">
              Nível de Energia
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono-num text-sm sm:text-lg font-extrabold text-[#00FF88]">
                {stats.energyPercent}%
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#00FF88] transition-all duration-500"
                  style={{ width: `${stats.energyPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#34D399]/30 bg-[#050906]/80 backdrop-blur-md px-3 py-2">
            <p className="font-mono-num text-[9px] sm:text-[10px] uppercase text-[#A3B3A9]">
              Coerência do Campo
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="font-mono-num text-sm sm:text-lg font-extrabold text-[#38BDF8]">
                {stats.coherencePercent}%
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-[#38BDF8] transition-all duration-500"
                  style={{ width: `${stats.coherencePercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl border border-[#34D399]/30 bg-[#050906]/80 backdrop-blur-md px-3 py-2 flex flex-col justify-center">
            <p className="font-mono-num text-[9px] sm:text-[10px] uppercase text-[#A3B3A9]">
              Chakras ({stats.unlockedChakrasCount}/7)
            </p>
            <div className="mt-1.5 flex items-center gap-1.5">
              {stats.chakras.map((c) => (
                <span
                  key={c.id}
                  title={`${c.name} (${c.hz} Hz)`}
                  className="h-2.5 flex-1 rounded-full transition-all"
                  style={{
                    backgroundColor: c.isUnlocked ? c.color : 'rgba(255,255,255,0.12)',
                    boxShadow: c.isUnlocked ? `0 0 8px ${c.color}` : undefined,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Header & Visual Mode Switcher */}
      <section className="pt-2 flex flex-col items-center text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
          <span className="font-semibold text-[#34D399]">Pilar 06 · METAFÍSICA</span>
          <span aria-hidden="true">·</span>
          <span>Energia vital &amp; Kundalini · Ciclos de 33 dias</span>
        </div>

        <h1 className="mt-3 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F7F4]">
          METAFÍSICA
        </h1>
        <p className="mt-2.5 max-w-2xl text-base sm:text-[17px] text-[#A3B3A9]">
          Retenção Seminal e Ativação da Kundalini. Transmute energia em disciplina, foco e
          expansão contínua.
        </p>

        {/* 3 Visual Modes Switcher */}
        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#34D399]/24 bg-[#07100c]/75 p-1.5 backdrop-blur-md">
          {VIEW_MODES.map((m) => {
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  unlockAudio();
                  playClickSound(soundEnabled);
                  onChangeViewMode(m.id);
                }}
                className={`min-h-[40px] rounded-xl px-4 text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'btn-glow-primary'
                    : 'text-[#A3B3A9] hover:text-[#F4F7F4] hover:bg-white/5'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content Based on Selected Mode */}
      {viewMode === 'hybrid' && (
        <>
          <div className="glass-panel rounded-3xl p-5 sm:p-7 border border-[#34D399]/28 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
            <div className="lg:col-span-5">{renderAuraCard(false)}</div>
            <div className="lg:col-span-7">{renderEvolutionPanel()}</div>
          </div>
          {renderBioenergeticsLab(false)}
        </>
      )}

      {viewMode === 'aura' && (
        <div className="glass-panel rounded-3xl p-5 sm:p-7 border border-[#34D399]/28 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          <div className="lg:col-span-6">{renderAuraCard(true)}</div>
          <div className="lg:col-span-6">{renderEvolutionPanel()}</div>
        </div>
      )}

      {viewMode === 'lab' && (
        <div className="space-y-6">
          {renderBioenergeticsLab(true)}
          <div className="glass-panel rounded-3xl p-5 sm:p-7 border border-[#34D399]/28">
            {renderEvolutionPanel()}
          </div>
        </div>
      )}

      {/* Collapsible Cycle History */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setHistoryOpen((v) => !v)}
          aria-expanded={historyOpen}
          className="w-full flex items-center justify-between gap-3 text-left"
        >
          <span className="inline-flex items-center gap-2.5 font-display text-base sm:text-lg font-bold text-[#F4F7F4]">
            <History className="h-5 w-5 text-[#34D399]" aria-hidden="true" />
            <span>Histórico de ciclos</span>
            <span className="font-mono-num text-xs font-medium text-[#A3B3A9]">
              ({metaphysics.cycleHistory.length})
            </span>
          </span>
          {historyOpen ? (
            <ChevronUp className="h-5 w-5 text-[#A3B3A9]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#A3B3A9]" aria-hidden="true" />
          )}
        </button>

        {historyOpen && (
          <div className="mt-4 space-y-2.5 border-t border-[#34D399]/16 pt-4">
            {metaphysics.cycleHistory.length > 0 ? (
              [...metaphysics.cycleHistory].reverse().map((entry) => (
                <div
                  key={entry.id}
                  className="glass-subtile rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-[#A855F7] shrink-0" aria-hidden="true" />
                    <span className="font-semibold text-[#F4F7F4]">
                      {entry.days} dias · {entry.cycleLabel}
                    </span>
                  </div>
                  <span className="font-mono-num text-[#A3B3A9]">
                    {formatDatePt(entry.startedAt)} → {formatDatePt(entry.endedAt)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[#A3B3A9]">
                Nenhum ciclo anterior encerrado ainda. Ao reiniciar um ciclo, seu recorde e
                histórico ficam salvos aqui permanentemente.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Fullscreen Expanded Bioenergetics Lab Modal */}
      {expandedLab && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050706]/90 px-4 py-6 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Painel Bioenergético ampliado"
          onClick={() => setExpandedLab(false)}
        >
          <div
            className="relative w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setExpandedLab(false)}
              aria-label="Fechar visualização ampliada"
              className="btn-glow-icon absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#F4F7F4]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            {renderBioenergeticsLab(true)}
          </div>
        </div>
      )}
    </div>
  );
}
