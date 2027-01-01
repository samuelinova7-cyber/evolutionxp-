import { Link2, Play, Repeat, Sparkles, Upload, Video } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { playClickSound, unlockAudio } from '../lib/audio';
import type { IaVideoConfig } from '../lib/evolution';

interface IaReactiveVideoSlotProps {
  config: IaVideoConfig;
  localObjectUrl: string | null;
  isSpeaking: boolean;
  soundEnabled: boolean;
  onSaveUrl: (url: string) => void;
  onSelectLocalFile: (file: File) => void;
  onToggleIdleMode: () => void;
  onTestSpeech: () => void;
}

export function IaReactiveVideoSlot({
  config,
  localObjectUrl,
  isSpeaking,
  soundEnabled,
  onSaveUrl,
  onSelectLocalFile,
  onToggleIdleMode,
  onTestSpeech,
}: IaReactiveVideoSlotProps) {
  const [showPicker, setShowPicker] = useState(false);
  const [urlDraft, setUrlDraft] = useState(config.videoUrl);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeSrc = localObjectUrl || config.videoUrl.trim() || '';
  const hasVideo = Boolean(activeSrc) && !videoFailed;

  useEffect(() => {
    setUrlDraft(config.videoUrl);
  }, [config.videoUrl]);

  useEffect(() => {
    setVideoFailed(false);
  }, [activeSrc]);

  // Synchronize video playback with the header robot's isSpeaking state
  useEffect(() => {
    const el = videoRef.current;
    if (!el || !hasVideo) return;

    if (isSpeaking) {
      el.playbackRate = 1;
      el.play().catch(() => {
        // Ignore autoplay promise rejections smoothly
      });
    } else if (config.idleMode === 'slow_loop') {
      el.playbackRate = 0.45;
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [isSpeaking, config.idleMode, hasVideo]);

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    unlockAudio();
    playClickSound(soundEnabled);
    onSaveUrl(urlDraft.trim());
    setShowPicker(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    unlockAudio();
    playClickSound(soundEnabled);
    onSelectLocalFile(file);
    setShowPicker(false);
    e.target.value = '';
  };

  return (
    <section
      aria-labelledby="ia-video-slot-heading"
      className={`glass-panel-strong rounded-3xl overflow-hidden transition-all duration-500 ${
        isSpeaking
          ? 'border-[#FACC15]/75 animate-evo-ia-border-glow'
          : 'border-[#34D399]/35'
      }`}
    >
      {/* Clean Video Surface (zero text clutter overlaid during playback) */}
      <div className="relative w-full aspect-video bg-[#050706] overflow-hidden">
        {hasVideo ? (
          <video
            ref={videoRef}
            src={activeSrc}
            muted
            loop
            playsInline
            preload="auto"
            onError={() => setVideoFailed(true)}
            aria-label="Vídeo reativo da IA Evolution"
            className={`h-full w-full object-cover transition-all duration-500 ${
              isSpeaking
                ? 'opacity-100 animate-evo-ia-video-pulse'
                : config.idleMode === 'slow_loop'
                  ? 'opacity-82 scale-100'
                  : 'opacity-72 scale-100'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center bg-gradient-to-br from-[#07120d] via-[#050706] to-[#0a140f]">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl border transition-all ${
                isSpeaking
                  ? 'border-[#FACC15]/70 bg-[#FACC15]/15 shadow-[0_0_30px_rgba(250,204,21,0.35)] scale-110'
                  : 'border-[#34D399]/35 bg-[#10B981]/10'
              }`}
            >
              <Video
                className={`h-8 w-8 ${isSpeaking ? 'text-[#FEF08A]' : 'text-[#34D399]'}`}
                aria-hidden="true"
              />
            </div>
            <div className="space-y-1 max-w-md">
              <p className="font-display text-base sm:text-lg font-bold text-[#F4F7F4]">
                Slot de Vídeo IA — adicione seu arquivo MP4/WebM aqui
              </p>
              <p className="text-xs text-[#A3B3A9]">
                Quando o robô do cabeçalho falar, este vídeo ganhará vida automaticamente em
                sincronia.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                onTestSpeech();
              }}
              className="btn-glow-primary mt-1 min-h-[40px] inline-flex items-center gap-2 rounded-xl px-4 text-xs font-bold"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Testar Fala</span>
            </button>
          </div>
        )}
      </div>

      {/* Discreet Controls & Status cleanly BELOW the video */}
      <div className="p-4 sm:p-5 border-t border-[#34D399]/18 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`h-2.5 w-2.5 rounded-full shrink-0 transition-all ${
                isSpeaking
                  ? 'bg-[#FACC15] shadow-[0_0_12px_rgba(250,204,21,0.9)]'
                  : 'bg-[#00FF88]/60'
              }`}
            />
            <div className="min-w-0">
              <h2
                id="ia-video-slot-heading"
                className="font-display text-sm sm:text-base font-bold text-[#F4F7F4] truncate"
              >
                Avatar IA Reativo
              </h2>
              <p className="text-[11px] text-[#A3B3A9]">
                {isSpeaking
                  ? 'Sincronizado — IA falando agora'
                  : config.idleMode === 'slow_loop'
                    ? 'Em repouso · loop lento'
                    : 'Em repouso · pausado no frame'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                playClickSound(soundEnabled);
                setShowPicker((v) => !v);
              }}
              className="btn-glow-secondary min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#F4F7F4]"
            >
              <Upload className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
              <span>Trocar Vídeo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                unlockAudio();
                playClickSound(soundEnabled);
                onToggleIdleMode();
              }}
              className="btn-glow-secondary min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#A3B3A9]"
            >
              <Repeat className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
              <span>
                {config.idleMode === 'slow_loop' ? 'Loop lento' : 'Pausar em repouso'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                unlockAudio();
                onTestSpeech();
              }}
              className="btn-glow-primary min-h-[38px] inline-flex items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Testar Fala</span>
            </button>
          </div>
        </div>

        {showPicker && (
          <div className="glass-subtile rounded-2xl p-4 space-y-3 animate-evo-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleFileChange}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn-glow-primary min-h-[40px] inline-flex items-center gap-2 rounded-xl px-4 text-xs font-bold"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Escolher MP4 / WebM do dispositivo</span>
              </button>
            </div>

            <form onSubmit={handleSaveUrl} className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Link2
                  className="h-4 w-4 text-[#34D399] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="Ou cole o link HTTPS de um vídeo MP4 / WebM..."
                  className="glass-input w-full min-h-[40px] rounded-xl pl-9 pr-3 text-xs sm:text-sm"
                />
              </div>
              <button
                type="submit"
                className="btn-glow-secondary min-h-[40px] rounded-xl px-4 text-xs font-bold text-[#00FF88] whitespace-nowrap"
              >
                Aplicar link
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
