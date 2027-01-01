import { MessageSquare, Sparkles, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { playClickSound, unlockAudio } from '../lib/audio';
import type { RobotFrequency, RobotPreferences, RobotSpeechEntry } from '../lib/evolution';

interface HeaderRobotAssistantProps {
  currentMessage: RobotSpeechEntry | null;
  isSpeaking: boolean;
  soundEnabled: boolean;
  prefs: RobotPreferences;
  history: RobotSpeechEntry[];
  onTriggerTip: () => void;
  onToggleVoice: () => void;
  onChangeFrequency: (freq: RobotFrequency) => void;
  onClearHistory: () => void;
}

const FREQ_OPTIONS: { id: RobotFrequency; label: string }[] = [
  { id: 'moderate', label: 'Moderada' },
  { id: 'low', label: 'Baixa' },
  { id: 'achievements', label: 'Só conquistas' },
];

export function HeaderRobotAssistant({
  currentMessage,
  isSpeaking,
  soundEnabled,
  prefs,
  history,
  onTriggerTip,
  onToggleVoice,
  onChangeFrequency,
  onClearHistory,
}: HeaderRobotAssistantProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative flex items-center gap-2 min-w-0">
      {/* Compact Robot Avatar Button */}
      <button
        type="button"
        onClick={() => {
          unlockAudio();
          playClickSound(soundEnabled);
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        aria-label="Abrir assistente IA Evolution"
        className={`relative flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl border bg-[#07120d]/85 backdrop-blur-md transition-all ${
          isSpeaking
            ? 'border-[#FACC15]/85 animate-evo-robot-speak'
            : 'border-[#00FF88]/45 animate-evo-robot-breathe hover:border-[#00FF88]'
        }`}
      >
        <svg viewBox="0 0 36 36" className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true">
          {/* Antenna */}
          <line x1="18" y1="4" x2="18" y2="9" stroke="#34D399" strokeWidth="2" strokeLinecap="round" />
          <circle
            cx="18"
            cy="3.5"
            r="2"
            fill={isSpeaking ? '#FACC15' : '#00FF88'}
          />
          {/* Head */}
          <rect
            x="6"
            y="9"
            width="24"
            height="20"
            rx="6"
            fill="#0b1a13"
            stroke={isSpeaking ? '#FACC15' : '#00FF88'}
            strokeWidth="1.8"
          />
          {/* Eyes */}
          <circle
            cx="13.5"
            cy="18"
            r={isSpeaking ? 2.8 : 2.3}
            fill={isSpeaking ? '#FEF08A' : '#00FF88'}
          />
          <circle
            cx="22.5"
            cy="18"
            r={isSpeaking ? 2.8 : 2.3}
            fill={isSpeaking ? '#FEF08A' : '#00FF88'}
          />
          {/* Mouth / Speech bar */}
          <rect
            x="13"
            y="23"
            width="10"
            height={isSpeaking ? 2.8 : 1.6}
            rx="1.2"
            fill={isSpeaking ? '#00FF88' : '#34D399'}
          />
        </svg>
        {isSpeaking && (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-[#FACC15] shadow-[0_0_8px_rgba(250,204,21,0.9)]"
          />
        )}
      </button>

      {/* Live Speech Ticker next to Robot on wider desktop */}
      {currentMessage && (
        <button
          type="button"
          onClick={() => {
            unlockAudio();
            playClickSound(soundEnabled);
            setOpen((v) => !v);
          }}
          title={currentMessage.text}
          className={`hidden 2xl:flex items-center gap-2 max-w-[230px] rounded-xl border px-3 py-1.5 text-left text-[11px] leading-tight transition-colors ${
            isSpeaking
              ? 'border-[#FACC15]/55 bg-[#12180c]/85 text-[#FEF08A]'
              : 'border-[#34D399]/24 bg-[#07110c]/75 text-[#A3B3A9] hover:text-[#F4F7F4]'
          }`}
        >
          {isSpeaking && (
            <span aria-hidden="true" className="flex items-end gap-0.5 h-3 shrink-0">
              <span className="w-0.5 h-3 bg-[#FACC15] rounded-full animate-evo-voice-bar" />
              <span
                className="w-0.5 h-3 bg-[#00FF88] rounded-full animate-evo-voice-bar"
                style={{ animationDelay: '120ms' }}
              />
              <span
                className="w-0.5 h-3 bg-[#FACC15] rounded-full animate-evo-voice-bar"
                style={{ animationDelay: '240ms' }}
              />
            </span>
          )}
          <span className="truncate">{currentMessage.text}</span>
        </button>
      )}

      {/* Popover Drawer */}
      {open && (
        <div
          role="dialog"
          aria-label="Assistente Robô Evolution"
          className="glass-modal fixed sm:absolute top-16 sm:top-12 left-3 right-3 sm:left-0 sm:right-auto z-50 sm:w-[340px] rounded-2xl p-4 space-y-3.5 animate-evo-scale-in"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#34D399]/20 pb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#00FF88]" aria-hidden="true" />
              <div>
                <p className="font-display text-sm font-bold text-[#F4F7F4]">Coach IA Evolution</p>
                <p className="text-[10px] text-[#34D399]">
                  {isSpeaking ? 'Falando agora...' : 'Online · contextual'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fechar assistente"
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#A3B3A9] hover:text-[#F4F7F4]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Active Speech Highlight */}
          {currentMessage && (
            <div className="rounded-xl border border-[#00FF88]/35 bg-[#00FF88]/8 p-3 text-xs leading-relaxed text-[#E2ECE6]">
              “{currentMessage.text}”
            </div>
          )}

          {/* Action + Voice Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                onTriggerTip();
              }}
              className="btn-glow-primary flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Falar agora / Dica</span>
            </button>

            <button
              type="button"
              onClick={() => {
                unlockAudio();
                playClickSound(soundEnabled);
                onToggleVoice();
              }}
              aria-pressed={prefs.voiceEnabled}
              title={prefs.voiceEnabled ? 'Desativar voz do robô' : 'Ativar voz do robô'}
              className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap ${
                prefs.voiceEnabled
                  ? 'border-[#00FF88]/60 bg-[#00FF88]/15 text-[#00FF88]'
                  : 'border-[#34D399]/24 text-[#A3B3A9]'
              }`}
            >
              {prefs.voiceEnabled ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Voz</span>
            </button>
          </div>

          {/* Frequency selector */}
          <div className="space-y-1.5">
            <p className="text-[11px] font-medium text-[#A3B3A9]">Frequência de avisos</p>
            <div className="grid grid-cols-3 gap-1.5">
              {FREQ_OPTIONS.map((opt) => {
                const active = prefs.frequency === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      onChangeFrequency(opt.id);
                    }}
                    className={`min-h-[32px] rounded-lg text-[10px] font-semibold border transition-colors ${
                      active
                        ? 'border-[#00FF88]/65 bg-[#00FF88]/16 text-[#00FF88]'
                        : 'border-[#34D399]/18 text-[#A3B3A9] hover:text-[#F4F7F4]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent Speech History */}
          <div className="space-y-2 border-t border-[#34D399]/16 pt-2.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-medium text-[#A3B3A9]">
                Histórico recente ({history.length})
              </span>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    onClearHistory();
                  }}
                  className="inline-flex items-center gap-1 text-[#A3B3A9] hover:text-[#FF6B6B]"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Limpar</span>
                </button>
              )}
            </div>
            <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1">
              {history.length > 0 ? (
                [...history].reverse().map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg bg-[#050c09]/75 border border-[#34D399]/14 px-2.5 py-2 text-[11px] leading-snug text-[#E2ECE6]"
                  >
                    {item.text}
                  </div>
                ))
              ) : (
                <p className="text-[11px] text-[#A3B3A9]/80">
                  As falas recentes do robô aparecerão aqui.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
