import {
  BookOpen,
  Check,
  History,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  type BookMeditationAudioMode,
  playBookStageTransitionSound,
  playClickSound,
  playErrorSound,
  startBookMeditationAudio,
  stopBookMeditationAudio,
  unlockAudio,
  updateBookMeditationAudio,
} from '../lib/audio';
import {
  BOOK_MINDFULNESS_MIN_SECONDS,
  BOOK_MINDFULNESS_XP,
  type BookRecord,
  formatTimerMMSS,
} from '../lib/evolution';

interface BookMindfulnessPanelProps {
  books: BookRecord[];
  selectedBookId: string | null;
  soundEnabled: boolean;
  audioMode: BookMeditationAudioMode;
  audioVolume: number;
  onAddBook: (payload: { title: string; author: string; theme: string }) => void;
  onSelectBook: (bookId: string) => void;
  onDeleteBook: (bookId: string) => void;
  onUpdateNotes: (bookId: string, notes: string) => void;
  onUpdateElapsed: (bookId: string, elapsedSeconds: number) => void;
  onCompleteBookSession: (bookId: string, elapsedSeconds: number) => void;
  onResetBookTimer: (bookId: string) => void;
  onChangeAudioMode: (mode: BookMeditationAudioMode) => void;
  onChangeAudioVolume: (volume: number) => void;
}

const BOOK_AUDIO_MODES: { id: BookMeditationAudioMode; label: string; hint: string }[] = [
  { id: 'rhythmic', label: 'Tic-Tac Rítmico', hint: 'Pulso curto estilo minigame' },
  { id: 'zen', label: 'Pulso Zen', hint: 'Respiração harmônica suave' },
  { id: 'alerts', label: 'Só Marcos', hint: 'Apenas sinos em 10, 20 e 30 min' },
];

const GUIDED_STAGES = [
  {
    stage: 1,
    range: '00:00–10:00',
    startSec: 0,
    endSec: 600,
    title: 'Ancoragem & Respiração',
    description: 'Desacelere e entre no presente.',
  },
  {
    stage: 2,
    range: '10:00–20:00',
    startSec: 600,
    endSec: 1200,
    title: 'Imersão na Temática',
    description: 'Contemple a tese central do livro e como ela se aplica à sua realidade.',
  },
  {
    stage: 3,
    range: '20:00–30:00',
    startSec: 1200,
    endSec: 1800,
    title: 'Integração & Conclusão',
    description: 'Defina 1 ação prática e consolide o aprendizado.',
  },
];

function formatDatePtShort(ts: number): string {
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} às ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function BookMindfulnessPanel({
  books,
  selectedBookId,
  soundEnabled,
  audioMode,
  audioVolume,
  onAddBook,
  onSelectBook,
  onDeleteBook,
  onUpdateNotes,
  onUpdateElapsed,
  onCompleteBookSession,
  onResetBookTimer,
  onChangeAudioMode,
  onChangeAudioVolume,
}: BookMindfulnessPanelProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [theme, setTheme] = useState('');
  const [formOpen, setFormOpen] = useState(books.length === 0);

  const selectedBook = books.find((b) => b.id === selectedBookId) ?? books[0] ?? null;

  const [isRunning, setIsRunning] = useState(false);
  const [liveElapsed, setLiveElapsed] = useState(selectedBook?.elapsedSeconds ?? 0);
  const [transitionBanner, setTransitionBanner] = useState<string | null>(null);
  const [hintText, setHintText] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const startTsRef = useRef<number | null>(null);
  const baseElapsedRef = useRef<number>(selectedBook?.elapsedSeconds ?? 0);
  const runningBookIdRef = useRef<string | null>(null);
  const soundEnabledRef = useRef(soundEnabled);
  const firedStageRef = useRef<{ s2: boolean; s3: boolean; done: boolean }>({
    s2: false,
    s3: false,
    done: false,
  });

  soundEnabledRef.current = soundEnabled;

  // Sync displayed elapsed when switching books while paused
  useEffect(() => {
    if (!isRunning) {
      const nextElapsed = selectedBook?.elapsedSeconds ?? 0;
      setLiveElapsed(nextElapsed);
      baseElapsedRef.current = nextElapsed;
    }
  }, [selectedBook?.id, selectedBook?.elapsedSeconds, isRunning]);

  // Clean up audio loop on unmount
  useEffect(() => {
    return () => {
      stopBookMeditationAudio(false);
    };
  }, []);

  // Keep Web Audio loop in sync with timer/mute/mode/volume
  useEffect(() => {
    updateBookMeditationAudio(audioMode, audioVolume, soundEnabled, isRunning);
  }, [audioMode, audioVolume, soundEnabled, isRunning]);

  // Real-time countdown & automatic stage transitions (10 / 20 / 30 min)
  useEffect(() => {
    if (!isRunning || !runningBookIdRef.current) return;

    const intervalId = window.setInterval(() => {
      if (startTsRef.current === null || !runningBookIdRef.current) return;
      const delta = Math.floor((Date.now() - startTsRef.current) / 1000);
      const next = Math.max(0, baseElapsedRef.current + delta);
      setLiveElapsed(next);

      if (next > 0 && next % 5 === 0) {
        onUpdateElapsed(runningBookIdRef.current, next);
      }

      if (!firedStageRef.current.s2 && next >= 600 && next < 1200) {
        firedStageRef.current.s2 = true;
        playBookStageTransitionSound(soundEnabledRef.current, 2);
        setTransitionBanner('Etapa 2 iniciada: Imersão na Temática do livro (10:00–20:00)');
        window.setTimeout(() => setTransitionBanner(null), 7000);
      }

      if (!firedStageRef.current.s3 && next >= 1200 && next < BOOK_MINDFULNESS_MIN_SECONDS) {
        firedStageRef.current.s2 = true;
        firedStageRef.current.s3 = true;
        playBookStageTransitionSound(soundEnabledRef.current, 3);
        setTransitionBanner('Etapa 3 iniciada: Integração & 1 Ação Prática (20:00–30:00)');
        window.setTimeout(() => setTransitionBanner(null), 7000);
      }

      if (!firedStageRef.current.done && next >= BOOK_MINDFULNESS_MIN_SECONDS) {
        firedStageRef.current.done = true;
        const completedId = runningBookIdRef.current;
        stopBookMeditationAudio(false);
        playBookStageTransitionSound(soundEnabledRef.current, 'complete');
        setIsRunning(false);
        startTsRef.current = null;
        runningBookIdRef.current = null;
        setLiveElapsed(0);
        baseElapsedRef.current = 0;
        setTransitionBanner(`30:00 concluídos! +${BOOK_MINDFULNESS_XP} XP registrados para este livro.`);
        window.setTimeout(() => setTransitionBanner(null), 8000);
        onCompleteBookSession(completedId, next);
      }
    }, 500);

    return () => window.clearInterval(intervalId);
  }, [isRunning, onUpdateElapsed, onCompleteBookSession]);

  const handleSubmitBook = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanTheme = theme.trim();
    if (!cleanTitle || !cleanTheme) {
      playErrorSound(soundEnabled);
      return;
    }
    unlockAudio();
    playClickSound(soundEnabled);
    onAddBook({
      title: cleanTitle,
      author: author.trim() || 'Autor não informado',
      theme: cleanTheme,
    });
    setTitle('');
    setAuthor('');
    setTheme('');
    setFormOpen(false);
  };

  const handleStart = () => {
    if (!selectedBook) return;
    unlockAudio();
    const initialElapsed = selectedBook.elapsedSeconds;
    baseElapsedRef.current = initialElapsed;
    startTsRef.current = Date.now();
    runningBookIdRef.current = selectedBook.id;
    firedStageRef.current = {
      s2: initialElapsed >= 600,
      s3: initialElapsed >= 1200,
      done: false,
    };
    setLiveElapsed(initialElapsed);
    setHintText(null);
    setIsRunning(true);
    playClickSound(soundEnabled);
    startBookMeditationAudio(audioMode, audioVolume, soundEnabled);
  };

  const handlePause = () => {
    if (!isRunning || !runningBookIdRef.current) return;
    if (startTsRef.current !== null) {
      const total = baseElapsedRef.current + Math.floor((Date.now() - startTsRef.current) / 1000);
      onUpdateElapsed(runningBookIdRef.current, total);
      setLiveElapsed(total);
      baseElapsedRef.current = total;
    }
    startTsRef.current = null;
    runningBookIdRef.current = null;
    setIsRunning(false);
    stopBookMeditationAudio(false);
    playClickSound(soundEnabled);
  };

  const handleReset = () => {
    if (!selectedBook) return;
    if (isRunning && runningBookIdRef.current === selectedBook.id) {
      startTsRef.current = null;
      runningBookIdRef.current = null;
      setIsRunning(false);
      stopBookMeditationAudio(false);
    }
    baseElapsedRef.current = 0;
    setLiveElapsed(0);
    setHintText(null);
    setTransitionBanner(null);
    onResetBookTimer(selectedBook.id);
    playClickSound(soundEnabled);
  };

  const handleFinishEarlyCheck = () => {
    if (!selectedBook) return;
    const current =
      isRunning && runningBookIdRef.current === selectedBook.id && startTsRef.current !== null
        ? baseElapsedRef.current + Math.floor((Date.now() - startTsRef.current) / 1000)
        : selectedBook.elapsedSeconds;
    if (current < BOOK_MINDFULNESS_MIN_SECONDS) {
      playErrorSound(soundEnabled);
      setHintText(
        `Faltam ${formatTimerMMSS(BOOK_MINDFULNESS_MIN_SECONDS - current)} para completar os 30:00 obrigatórios.`
      );
      window.setTimeout(() => setHintText(null), 4000);
      return;
    }
    stopBookMeditationAudio(false);
    playBookStageTransitionSound(soundEnabled, 'complete');
    setIsRunning(false);
    startTsRef.current = null;
    runningBookIdRef.current = null;
    setLiveElapsed(0);
    baseElapsedRef.current = 0;
    onCompleteBookSession(selectedBook.id, current);
  };

  const displayedElapsed =
    isRunning && runningBookIdRef.current === selectedBook?.id
      ? liveElapsed
      : selectedBook?.elapsedSeconds ?? 0;
  const remaining = Math.max(0, BOOK_MINDFULNESS_MIN_SECONDS - displayedElapsed);
  const progressPct = Math.min(100, Math.round((displayedElapsed / BOOK_MINDFULNESS_MIN_SECONDS) * 100));
  const activeStageNumber = displayedElapsed >= 1200 ? 3 : displayedElapsed >= 600 ? 2 : 1;

  return (
    <section
      aria-labelledby="books-mindfulness-heading"
      className="glass-panel-strong rounded-3xl p-5 sm:p-7 border border-[#34D399]/35 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.16em] text-[#34D399]">
            Livros &amp; Contemplação · Mindfulness 30 min
          </p>
          <h2
            id="books-mindfulness-heading"
            className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]"
          >
            Meditação por temática de livro
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#A3B3A9]">
            Adicione um livro lido, escolha a temática central e conclua 30:00 de meditação guiada
            para ganhar <strong className="text-[#FEF08A]">+{BOOK_MINDFULNESS_XP} XP</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            unlockAudio();
            playClickSound(soundEnabled);
            setFormOpen((v) => !v);
          }}
          className="btn-glow-primary min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 text-xs sm:text-sm font-bold whitespace-nowrap"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
          <span>{formOpen ? 'Fechar formulário' : 'Adicionar livro'}</span>
        </button>
      </div>

      {/* Add Book Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmitBook}
          className="glass-subtile rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-3.5"
        >
          <label className="space-y-1.5 text-xs">
            <span className="text-[#A3B3A9] font-medium">Título do livro *</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: A Psicologia Financeira"
              className="glass-input w-full min-h-[42px] rounded-xl px-3.5 text-sm"
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-[#A3B3A9] font-medium">Autor</span>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Ex.: Morgan Housel"
              className="glass-input w-full min-h-[42px] rounded-xl px-3.5 text-sm"
            />
          </label>
          <label className="space-y-1.5 text-xs">
            <span className="text-[#A3B3A9] font-medium">Temática / Assunto central *</span>
            <input
              type="text"
              required
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="Ex.: Alavancagem e Risco"
              className="glass-input w-full min-h-[42px] rounded-xl px-3.5 text-sm"
            />
          </label>
          <div className="md:col-span-3 flex justify-end gap-2">
            <button
              type="submit"
              className="btn-glow-primary min-h-[42px] rounded-xl px-5 text-xs sm:text-sm font-bold"
            >
              Salvar livro na biblioteca
            </button>
          </div>
        </form>
      )}

      {/* Book Library Chips */}
      {books.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#A3B3A9]">
            Sua biblioteca ({books.length} {books.length === 1 ? 'livro' : 'livros'}):
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {books.map((book) => {
              const isSelected = selectedBook?.id === book.id;
              return (
                <div
                  key={book.id}
                  className={`rounded-2xl border p-3.5 flex items-start justify-between gap-2 transition-all ${
                    isSelected
                      ? 'border-[#00FF88]/70 bg-[#00FF88]/10 shadow-[0_0_20px_rgba(0,255,136,0.16)]'
                      : 'border-[#34D399]/20 bg-[#060c09]/70 hover:border-[#34D399]/42'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isRunning && runningBookIdRef.current !== book.id) {
                        handlePause();
                      }
                      playClickSound(soundEnabled);
                      onSelectBook(book.id);
                    }}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="h-3.5 w-3.5 text-[#34D399] shrink-0" aria-hidden="true" />
                      <span className="font-display text-sm font-bold text-[#F4F7F4] truncate">
                        {book.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#A3B3A9] truncate">{book.author}</p>
                    <p className="mt-1.5 text-[11px] font-medium text-[#FEF08A] truncate">
                      {book.theme}
                    </p>
                    <p className="mt-1 font-mono-num text-[10px] text-[#34D399]">
                      {book.completedCount} {book.completedCount === 1 ? 'sessão concluída' : 'sessões concluídas'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (isRunning && runningBookIdRef.current === book.id) {
                        handlePause();
                      }
                      playClickSound(soundEnabled);
                      onDeleteBook(book.id);
                    }}
                    aria-label={`Remover livro ${book.title}`}
                    className="h-8 w-8 shrink-0 inline-flex items-center justify-center rounded-lg text-[#A3B3A9]/70 hover:text-[#FF6B6B] hover:bg-[#FF2929]/10 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Active Book Contemplation & 30:00 Guided Timer */}
      {selectedBook ? (
        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-6 border border-[#34D399]/30">
          {/* Prompt de Contemplação */}
          <div className="rounded-2xl border border-[#FACC15]/38 bg-gradient-to-br from-[#FACC15]/10 via-[#07120d]/80 to-[#00FF88]/8 p-5 text-center space-y-1.5">
            <p className="font-mono-num text-[10px] uppercase tracking-[0.2em] text-[#FACC15]">
              Prompt de Contemplação · {selectedBook.title}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#FEF08A]">
              “{selectedBook.theme}”
            </h3>
            <p className="text-xs text-[#A3B3A9]">
              {selectedBook.author} · Observe seus pensamentos e aplique esta tese à sua vida real.
            </p>
          </div>

          {/* 3 Guided Stages */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {GUIDED_STAGES.map((st) => {
              const isActive = activeStageNumber === st.stage && (isRunning || displayedElapsed > 0);
              const isDone = displayedElapsed >= st.endSec;
              return (
                <div
                  key={st.stage}
                  className={`rounded-2xl border p-4 transition-all duration-300 ${
                    isDone
                      ? 'border-[#00FF88]/70 bg-[#00FF88]/12 shadow-[0_0_20px_rgba(0,255,136,0.2)]'
                      : isActive
                        ? 'border-[#FACC15]/75 bg-[#FACC15]/10 shadow-[0_0_24px_rgba(250,204,21,0.22)]'
                        : 'border-[#34D399]/18 bg-[#050b08]/65 opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
                    <span className={isDone ? 'text-[#00FF88] font-bold' : isActive ? 'text-[#FEF08A] font-bold' : 'text-[#34D399]'}>
                      Etapa {st.stage} · {st.range}
                    </span>
                    {isDone && <Check className="h-3.5 w-3.5 text-[#00FF88]" aria-hidden="true" />}
                  </div>
                  <p className="mt-1.5 font-display text-sm font-bold text-[#F4F7F4]">
                    {st.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#A3B3A9]">{st.description}</p>
                </div>
              );
            })}
          </div>

          {/* Timer + Audio Mode & Volume */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-xs text-[#A3B3A9]">Tempo restante (mínimo 30:00)</p>
                  <p
                    className={`font-mono-num text-4xl sm:text-5xl font-extrabold leading-none mt-1 ${
                      isRunning ? 'text-[#00FF88]' : 'text-[#F4F7F4]'
                    }`}
                    style={
                      isRunning
                        ? { textShadow: '0 0 22px rgba(0,255,136,0.55)' }
                        : undefined
                    }
                  >
                    {formatTimerMMSS(remaining)}
                  </p>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#FEF08A]">
                  {progressPct}%
                </span>
              </div>

              <div className="evo-progress-track h-2.5 w-full overflow-hidden rounded-full">
                <div
                  className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
                    progressPct > 0 ? 'evo-neon-bar-glow' : ''
                  }`}
                  style={{
                    background:
                      progressPct >= 100
                        ? 'linear-gradient(90deg, #F59E0B 0%, #FACC15 55%, #FEF08A 100%)'
                        : 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                    transform: `scaleX(${progressPct / 100})`,
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-2.5">
                {isRunning && runningBookIdRef.current === selectedBook.id ? (
                  <button
                    type="button"
                    onClick={handlePause}
                    className="btn-glow-secondary flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold text-[#00FF88]"
                  >
                    <Pause className="h-4 w-4" aria-hidden="true" />
                    <span>Pausar</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStart}
                    className="btn-glow-primary flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{displayedElapsed > 0 ? 'Retomar sessão' : 'Iniciar 30:00'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={displayedElapsed === 0 && !isRunning}
                  title="Resetar sessão"
                  aria-label="Resetar cronômetro do livro"
                  className="btn-glow-icon min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl text-[#A3B3A9] disabled:opacity-40"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={handleFinishEarlyCheck}
                  className="btn-glow-secondary min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-[#F4F7F4]"
                >
                  <Check className="h-3.5 w-3.5 text-[#00FF88]" aria-hidden="true" />
                  <span>Concluir</span>
                </button>
              </div>
            </div>

            {/* Book Meditation Audio Controls */}
            <div className="lg:col-span-6 glass-subtile rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#F4F7F4]">Áudio da contemplação</span>
                <span className="text-[#A3B3A9]">
                  {BOOK_AUDIO_MODES.find((m) => m.id === audioMode)?.hint}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {BOOK_AUDIO_MODES.map((m) => {
                  const selected = audioMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => {
                        unlockAudio();
                        playClickSound(soundEnabled);
                        onChangeAudioMode(m.id);
                      }}
                      className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold whitespace-nowrap transition-all ${
                        selected
                          ? 'btn-glow-primary'
                          : 'border border-[#34D399]/24 text-[#A3B3A9] hover:text-[#F4F7F4]'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-3 pt-1">
                {soundEnabled && audioVolume > 0 && audioMode !== 'alerts' ? (
                  <Volume2 className="h-4 w-4 text-[#00FF88] shrink-0" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#A3B3A9] shrink-0" aria-hidden="true" />
                )}
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  disabled={audioMode === 'alerts'}
                  value={Math.round(audioVolume * 100)}
                  onChange={(e) => onChangeAudioVolume(Number(e.target.value) / 100)}
                  aria-label="Volume do tic-tac da meditação de livros"
                  className="flex-1 h-2 rounded-full accent-[#00FF88] cursor-pointer disabled:opacity-40"
                />
                <span className="font-mono-num text-xs font-semibold text-[#F4F7F4] w-9 text-right">
                  {audioMode === 'alerts' ? 'OFF' : `${Math.round(audioVolume * 100)}%`}
                </span>
              </div>
            </div>
          </div>

          {transitionBanner && (
            <div className="rounded-xl border border-[#00FF88]/50 bg-[#00FF88]/12 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#A7F3D0] inline-flex items-center gap-2 animate-evo-fade-up">
              <Sparkles className="h-4 w-4 text-[#00FF88] shrink-0" aria-hidden="true" />
              <span>{transitionBanner}</span>
            </div>
          )}

          {hintText && (
            <p className="text-xs font-medium text-[#FEF08A]">{hintText}</p>
          )}

          {/* Notes & Insights linked to selected book */}
          <div className="space-y-2">
            <label
              htmlFor="book-insights-input"
              className="block text-xs font-semibold text-[#F4F7F4]"
            >
              Anotações &amp; insights deste livro (salvos automaticamente)
            </label>
            <textarea
              id="book-insights-input"
              rows={3}
              value={selectedBook.notes}
              onChange={(e) => onUpdateNotes(selectedBook.id, e.target.value)}
              placeholder="Registre aqui 1 insight central e 1 ação prática após meditar sobre a temática..."
              className="glass-input w-full rounded-xl px-4 py-3 text-sm"
            />
          </div>

          {/* Collapsible Book Session History */}
          <div className="border-t border-[#34D399]/18 pt-4">
            <button
              type="button"
              onClick={() => setHistoryOpen((v) => !v)}
              aria-expanded={historyOpen}
              className="w-full flex items-center justify-between text-xs sm:text-sm font-semibold text-[#A3B3A9] hover:text-[#F4F7F4]"
            >
              <span className="inline-flex items-center gap-2">
                <History className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                <span>Histórico de mindfulness deste livro ({selectedBook.sessions.length})</span>
              </span>
              <span className="font-mono-num text-[#34D399]">
                {historyOpen ? 'Ocultar' : 'Ver'}
              </span>
            </button>

            {historyOpen && (
              <div className="mt-3 space-y-2">
                {selectedBook.sessions.length > 0 ? (
                  [...selectedBook.sessions].reverse().map((s) => (
                    <div
                      key={s.id}
                      className="glass-subtile rounded-xl px-4 py-2.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-num">
                        <span className="text-[#00FF88] font-semibold">
                          {Math.max(30, Math.floor(s.durationSeconds / 60))} min concluídos
                        </span>
                        <span className="text-[#A3B3A9]">{formatDatePtShort(s.completedAt)}</span>
                      </div>
                      {s.insightSnapshot && (
                        <p className="text-[#E2ECE6]">{s.insightSnapshot}</p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#A3B3A9]">
                    Nenhuma sessão concluída ainda para este livro. Finalize 30:00 para salvar aqui.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="glass-subtile rounded-2xl p-6 text-center text-sm text-[#A3B3A9]">
          Adicione seu primeiro livro acima para liberar a meditação guiada de 30:00 vinculada à
          temática.
        </div>
      )}
    </section>
  );
}
