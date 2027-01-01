import {
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CAUSE_EFFECT_TABLE,
  CONSCIOUSNESS_TABLE,
  DEEP_SYMBOLS,
  FINAL_STAGES,
  HERMETIC_CONNECTION,
  HERMETIC_LAWS_OVERVIEW,
  HERMETIC_PRACTICE_STEPS,
  HERMETIC_ROUTINE,
  INTRO_SYMBOLS,
  MENTALISM_SEQUENCE,
} from '../data/caibalionData';
import {
  type BookMeditationAudioMode,
  playBookStageTransitionSound,
  playClickSound,
  playMeditationStartSound,
  playToggleOnSound,
  startBookMeditationAudio,
  stopBookMeditationAudio,
  unlockAudio,
  updateBookMeditationAudio,
} from '../lib/audio';
import {
  formatTimerMMSS,
  type HermeticPracticeStepId,
  MINDSET_STUDY_COMPLETE_BONUS_XP,
  MINDSET_STUDY_STEP_XP,
  MINDSET_STUDY_TIMER_MIN_SECONDS,
  MINDSET_STUDY_TIMER_XP,
  MINDSET_STUDY_TOTAL_STEPS,
  type MindSetStudyState,
  PILLAR_VIDEOS,
} from '../lib/evolution';

interface MindSetSectionProps {
  study: MindSetStudyState;
  totalMindSetXp: number;
  soundEnabled: boolean;
  audioMode: BookMeditationAudioMode;
  audioVolume: number;
  onToggleStep: (stepId: HermeticPracticeStepId) => void;
  onResetPractice: () => void;
  onUpdateReflection: (text: string) => void;
  onUpdateTimerElapsed: (elapsedSeconds: number) => void;
  onResetTimer: () => void;
  onCompleteTimerSession: (elapsedSeconds: number) => void;
  onChangeAudioMode: (mode: BookMeditationAudioMode) => void;
  onChangeAudioVolume: (volume: number) => void;
}

const HERMETIC_AUDIO_MODES: { id: BookMeditationAudioMode; label: string }[] = [
  { id: 'rhythmic', label: 'Tic-Tac Rítmico' },
  { id: 'zen', label: 'Pulso Zen' },
  { id: 'alerts', label: 'Só Marcos' },
];

const GUIDED_STAGES = [
  {
    id: 1,
    range: '00:00 – 10:00',
    title: 'Ancoragem & Silêncio',
    focus: 'Mentalismo e respiração consciente — observe os pensamentos sem segui-los.',
    start: 0,
    end: 600,
  },
  {
    id: 2,
    range: '10:00 – 20:00',
    title: 'Imersão nos Princípios',
    focus: 'Contemple Correspondência, Vibração, Polaridade e Ritmo na sua realidade atual.',
    start: 600,
    end: 1200,
  },
  {
    id: 3,
    range: '20:00 – 30:00',
    title: 'Integração & Direção',
    focus: 'Causa e Efeito e Gênero — escolha 1 ação prática e clara ao encerrar.',
    start: 1200,
    end: 1800,
  },
] as const;

export function MindSetSection({
  study,
  totalMindSetXp,
  soundEnabled,
  audioMode,
  audioVolume,
  onToggleStep,
  onResetPractice,
  onUpdateReflection,
  onUpdateTimerElapsed,
  onResetTimer,
  onCompleteTimerSession,
  onChangeAudioMode,
  onChangeAudioVolume,
}: MindSetSectionProps) {
  const [openPrinciple, setOpenPrinciple] = useState<number | null>(1);
  const [isRunning, setIsRunning] = useState(false);
  const [liveSeconds, setLiveSeconds] = useState<number>(study.timerElapsedSeconds ?? 0);
  const [pulseBanner, setPulseBanner] = useState<string | null>(null);
  const lastElapsedRef = useRef<number>(study.timerElapsedSeconds ?? 0);
  const startWallRef = useRef<number | null>(null);
  const baseSecondsRef = useRef<number>(study.timerElapsedSeconds ?? 0);
  const firedStageRef = useRef<Set<number>>(new Set());

  const completedCount = study.completedSteps.length;
  const practicePercent = Math.round((completedCount / MINDSET_STUDY_TOTAL_STEPS) * 100);
  const isPracticeComplete = completedCount >= MINDSET_STUDY_TOTAL_STEPS;
  const timerRemaining = Math.max(0, MINDSET_STUDY_TIMER_MIN_SECONDS - liveSeconds);
  const timerPercent = Math.min(
    100,
    Math.round((liveSeconds / MINDSET_STUDY_TIMER_MIN_SECONDS) * 100)
  );
  const canCompleteTimer = liveSeconds >= MINDSET_STUDY_TIMER_MIN_SECONDS;
  const currentStage =
    liveSeconds < 600 ? GUIDED_STAGES[0] : liveSeconds < 1200 ? GUIDED_STAGES[1] : GUIDED_STAGES[2];

  // Sync when persisted timer resets externally
  useEffect(() => {
    if (!isRunning) {
      const persisted = study.timerElapsedSeconds ?? 0;
      setLiveSeconds(persisted);
      lastElapsedRef.current = persisted;
      baseSecondsRef.current = persisted;
    }
  }, [study.timerElapsedSeconds, isRunning]);

  // Real-time accurate interval using wall clock
  useEffect(() => {
    if (!isRunning) return;
    const tickId = window.setInterval(() => {
      if (startWallRef.current === null) return;
      const elapsedNow =
        baseSecondsRef.current + Math.floor((Date.now() - startWallRef.current) / 1000);
      const clamped = Math.min(MINDSET_STUDY_TIMER_MIN_SECONDS, elapsedNow);

      if (clamped !== lastElapsedRef.current) {
        lastElapsedRef.current = clamped;
        setLiveSeconds(clamped);
        onUpdateTimerElapsed(clamped);

        if (clamped >= 600 && !firedStageRef.current.has(2)) {
          firedStageRef.current.add(2);
          playBookStageTransitionSound(soundEnabled, 2);
          setPulseBanner('10 minutos concluídos — Etapa 2: Imersão nos Princípios');
        }
        if (clamped >= 1200 && !firedStageRef.current.has(3)) {
          firedStageRef.current.add(3);
          playBookStageTransitionSound(soundEnabled, 3);
          setPulseBanner('20 minutos concluídos — Etapa 3: Integração & Direção');
        }
        if (clamped >= MINDSET_STUDY_TIMER_MIN_SECONDS) {
          setIsRunning(false);
          startWallRef.current = null;
          stopBookMeditationAudio(false);
          playBookStageTransitionSound(soundEnabled, 'complete');
          setPulseBanner('30 minutos concluídos! Clique em Concluir sessão para resgatar +50 XP.');
        }
      }
    }, 500);
    return () => window.clearInterval(tickId);
  }, [isRunning, onUpdateTimerElapsed, soundEnabled]);

  // Keep Web Audio ambient loop synced
  useEffect(() => {
    updateBookMeditationAudio(audioMode, audioVolume, soundEnabled, isRunning);
  }, [audioMode, audioVolume, soundEnabled, isRunning]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopBookMeditationAudio(true);
    };
  }, []);

  const handleToggleTimer = () => {
    unlockAudio();
    if (isRunning) {
      playClickSound(soundEnabled);
      setIsRunning(false);
      startWallRef.current = null;
      baseSecondsRef.current = liveSeconds;
      stopBookMeditationAudio(false);
      return;
    }
    if (canCompleteTimer) return;
    playMeditationStartSound(soundEnabled);
    baseSecondsRef.current = liveSeconds;
    startWallRef.current = Date.now();
    setIsRunning(true);
    setPulseBanner(null);
    startBookMeditationAudio(audioMode, audioVolume, soundEnabled);
  };

  const handleResetTimerLocal = () => {
    unlockAudio();
    playClickSound(soundEnabled);
    setIsRunning(false);
    startWallRef.current = null;
    baseSecondsRef.current = 0;
    lastElapsedRef.current = 0;
    firedStageRef.current.clear();
    setLiveSeconds(0);
    setPulseBanner(null);
    stopBookMeditationAudio(false);
    onResetTimer();
  };

  const handleFinishTimerSession = () => {
    unlockAudio();
    if (!canCompleteTimer) return;
    setIsRunning(false);
    startWallRef.current = null;
    baseSecondsRef.current = 0;
    lastElapsedRef.current = 0;
    firedStageRef.current.clear();
    stopBookMeditationAudio(false);
    onCompleteTimerSession(liveSeconds);
    setLiveSeconds(0);
    setPulseBanner(null);
  };

  const togglePrinciple = (num: number) => {
    unlockAudio();
    playClickSound(soundEnabled);
    setOpenPrinciple((curr) => (curr === num ? null : num));
  };

  return (
    <div className="space-y-10 sm:space-y-12">
      {/* Top Video — Clean unobstructed media (ZERO text over video) */}
      <section className="glass-panel-strong rounded-3xl overflow-hidden border border-[#34D399]/35 shadow-[0_0_36px_rgba(0,255,136,0.16)]">
        <div className="relative w-full aspect-video bg-[#050706]">
          <video
            src={PILLAR_VIDEOS.mindSetTop}
            autoPlay
            loop
            muted
            playsInline
            aria-label="Arte animada do Mind Set — O Caibalion"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Header & Intro cleanly BELOW the top video */}
        <div className="p-6 sm:p-8 border-t border-[#34D399]/18 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
              <span className="font-semibold text-[#34D399]">Pilar 07 · MIND SET</span>
              <span aria-hidden="true">·</span>
              <span>O Caibalion · Os sete princípios herméticos</span>
            </div>
            <span
              className="font-mono-num text-sm font-bold text-[#FEF08A]"
              style={{ textShadow: '0 0 12px rgba(250,204,21,0.4)' }}
            >
              +{totalMindSetXp} XP
            </span>
          </div>

          <h1 className="font-display text-[clamp(2rem,4.8vw,3.25rem)] font-extrabold leading-[1.06] tracking-tight text-[#F4F7F4]">
            MIND SET
          </h1>
          <p className="text-base sm:text-[17px] leading-relaxed text-[#E2ECE6]">
            Vamos entrar numa parte muito interessante do ocultismo: o universo como uma mente, a
            realidade como manifestação mental e o ser humano como participante desse processo.
          </p>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#A3B3A9]">
            O Caibalion é uma obra muito interessante para explorar isso porque apresenta sete
            princípios herméticos que procuram explicar a relação entre consciência, universo,
            energia, movimento e manifestação.
          </p>
          <div className="glass-subtile rounded-2xl p-4 text-xs sm:text-sm leading-relaxed text-[#A3B3A9]">
            <strong className="text-[#F4F7F4]">Uma observação importante:</strong> o Caibalion foi
            publicado em 1908, atribuído aos chamados Três Iniciados. Ele apresenta uma
            interpretação moderna do hermetismo, não necessariamente uma reprodução literal dos
            ensinamentos herméticos da Antiguidade.
          </div>
        </div>
      </section>

      {/* 1. O universo holográfico mental */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
        <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
          Seção 01
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
          1. O universo holográfico mental
        </h2>
        <p className="text-sm sm:text-base text-[#A3B3A9]">
          Uma das frases centrais do Caibalion é:
        </p>
        <blockquote className="rounded-2xl border border-[#FACC15]/40 bg-[#FACC15]/8 px-5 py-4 text-center font-display text-lg sm:text-2xl font-extrabold text-[#FEF08A]">
          “O TODO é Mente; o Universo é Mental.”
        </blockquote>
        <p className="text-sm sm:text-base leading-relaxed text-[#A3B3A9]">
          Mas o que isso significa? Dentro da filosofia hermética, a existência inteira estaria
          contida na Mente do TODO, uma consciência universal que seria a origem de todas as
          manifestações. Imagine assim:
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#E2ECE6]">
          <li className="glass-subtile rounded-xl px-4 py-3">
            • O universo físico seria uma manifestação.
          </li>
          <li className="glass-subtile rounded-xl px-4 py-3">
            • A matéria seria uma expressão dessa manifestação.
          </li>
          <li className="glass-subtile rounded-xl px-4 py-3">
            • A energia seria parte dos processos de transformação.
          </li>
          <li className="glass-subtile rounded-xl px-4 py-3">
            • A mente humana seria uma expressão individual dessa realidade.
          </li>
        </ul>
        <p className="text-sm sm:text-base leading-relaxed text-[#A3B3A9]">
          É como se a realidade fosse uma grande estrutura mental, na qual tudo está interligado.
        </p>
        <div className="glass-subtile rounded-2xl p-5 space-y-2.5 text-sm leading-relaxed text-[#A3B3A9]">
          <h3 className="font-display text-base font-bold text-[#F4F7F4]">
            E onde entra o conceito holográfico?
          </h3>
          <p>
            A ideia de holograma ajuda a ilustrar uma relação interessante: cada parte de um
            holograma pode conter informações sobre o todo. Isso se aproxima de uma interpretação
            hermética conhecida pela ideia de correspondência:
          </p>
          <p className="font-display text-base font-bold text-[#00FF88]">
            “Assim como é em cima, é embaixo.”
          </p>
          <p>
            Não significa que a ciência tenha comprovado que o universo seja literalmente um
            holograma mental. É uma analogia filosófica e espiritual.
          </p>
        </div>
      </section>

      {/* 2. As sete leis herméticas do Caibalion */}
      <section className="space-y-5">
        <div>
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
            Seção 02
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
            2. As sete leis herméticas do Caibalion
          </h2>
          <p className="mt-1 text-sm text-[#A3B3A9]">
            Estas são as sete leis, também chamadas de princípios herméticos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {HERMETIC_LAWS_OVERVIEW.map((law) => (
            <article
              key={law.number}
              className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-num text-xs font-bold text-[#34D399]">
                    Lei 0{law.number}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#F4F7F4]">{law.title}</h3>
                <p className="text-sm font-semibold text-[#FEF08A]">{law.axiom}</p>
                <p className="text-xs sm:text-sm leading-relaxed text-[#A3B3A9]">{law.summary}</p>
              </div>
              <div className="border-t border-[#34D399]/16 pt-3 text-xs leading-relaxed text-[#E2ECE6]">
                <span className="font-semibold text-[#00FF88]">Aplicação: </span>
                {law.application}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Como tudo se conecta */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
        <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
          Seção 03
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
          3. Como tudo se conecta?
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-[#A3B3A9]">
          Os sete princípios podem ser compreendidos como uma estrutura integrada. Imagine que você
          deseja construir alguma coisa na sua vida, seja um negócio, uma conquista ou uma
          transformação pessoal:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {HERMETIC_CONNECTION.map((item, idx) => (
            <div key={item.law} className="glass-subtile rounded-xl p-4 space-y-1">
              <p className="font-mono-num text-[11px] font-bold text-[#34D399]">
                0{idx + 1} · {item.law}
              </p>
              <p className="text-xs sm:text-sm text-[#E2ECE6]">{item.description}</p>
            </div>
          ))}
        </div>
        <p className="text-sm leading-relaxed text-[#A3B3A9]">
          Perceba: isso não significa que basta pensar para materializar qualquer coisa. Significa
          que, nessa leitura filosófica, a mente é o ponto de partida de uma cadeia de
          transformação.
        </p>
      </section>

      {/* Secondary Mind Set Art Video (9:16 clean, zero overlays) */}
      <section className="glass-panel-strong rounded-3xl overflow-hidden border border-[#34D399]/35 shadow-[0_0_32px_rgba(0,255,136,0.14)]">
        <div className="flex items-center justify-center bg-[#050706]/60 px-5 pt-6 sm:pt-8 pb-6">
          <div className="relative w-full max-w-[390px] aspect-[9/16] overflow-hidden rounded-3xl border border-[#34D399]/40 bg-[#050706] shadow-[0_0_36px_rgba(0,255,136,0.2)]">
            <video
              src={PILLAR_VIDEOS.mindSetArt}
              autoPlay
              loop
              muted
              playsInline
              aria-label="Arte simbólica hermética animada"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
        <div className="p-6 sm:p-8 border-t border-[#34D399]/18 space-y-4">
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
            Seção 04 &amp; 05
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
            4. O símbolo que representa tudo isso
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#A3B3A9]">
            Um símbolo poderoso para sintetizar o Caibalion é o Olho da Providência dentro de uma
            estrutura de geometria sagrada, com o universo ao redor. Existem também três símbolos
            especialmente interessantes:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {INTRO_SYMBOLS.map((sym) => (
              <div key={sym.name} className="glass-subtile rounded-xl p-4 space-y-1">
                <h3 className="font-display text-base font-bold text-[#F4F7F4]">{sym.name}</h3>
                <p className="text-xs sm:text-sm text-[#A3B3A9]">{sym.meaning}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-[#34D399]/18 pt-5 space-y-2.5">
            <h3 className="font-display text-xl font-bold text-[#F4F7F4]">
              5. O grande ensinamento
            </h3>
            <blockquote className="rounded-2xl border border-[#00FF88]/35 bg-[#00FF88]/8 px-5 py-4 text-center font-display text-base sm:text-xl font-bold text-[#00FF88]">
              “A mente concebe, a consciência observa, a intenção direciona e a ação transforma.”
            </blockquote>
            <p className="text-sm leading-relaxed text-[#A3B3A9]">
              O Caibalion nos convida a olhar para a realidade não apenas como algo que acontece
              conosco, mas também como algo que interpretamos e com o qual interagimos.
            </p>
            <p className="text-sm font-semibold text-[#FEF08A]">
              “Conhecer a mente é começar a compreender os princípios pelos quais interpretamos o
              universo.”
            </p>
          </div>
        </div>
      </section>

      {/* Deep Study Accordions: O CAIBALION (7 Princípios Aprofundados) */}
      <section className="space-y-4">
        <div>
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
            Estudo Aprofundado · O Caibalion
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
            Os sete princípios e a arquitetura mental do universo
          </h2>
          <p className="mt-1.5 text-sm text-[#A3B3A9]">
            Toque em cada princípio para estudar os fundamentos, analogias e exercícios práticos
            de meditação e autoconhecimento.
          </p>
        </div>

        <div className="space-y-3">
          {/* 1. Mentalismo */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => togglePrinciple(1)}
              aria-expanded={openPrinciple === 1}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div>
                <p className="font-mono-num text-xs text-[#34D399] font-semibold">Princípio 01</p>
                <p className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]">
                  1. O Princípio do Mentalismo
                </p>
              </div>
              {openPrinciple === 1 ? (
                <ChevronUp className="h-5 w-5 text-[#00FF88] shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#A3B3A9] shrink-0" />
              )}
            </button>
            {openPrinciple === 1 && (
              <div className="border-t border-[#34D399]/16 p-5 sm:p-6 space-y-5 text-sm leading-relaxed text-[#A3B3A9]">
                <p className="text-base font-bold text-[#FEF08A]">
                  “O TODO é Mente; o Universo é Mental.”
                </p>
                <p>
                  Este é o primeiro e um dos mais importantes princípios do Caibalion. Ele propõe
                  que a realidade, em sua origem fundamental, está relacionada à Mente do TODO.
                  Precisamos compreender três níveis dessa ideia:
                </p>

                <div className="glass-subtile rounded-2xl p-4 sm:p-5 space-y-2.5">
                  <h4 className="font-display text-base font-bold text-[#F4F7F4]">
                    1.1. A Mente do TODO
                  </h4>
                  <p>
                    O TODO representa aquilo que estaria além das manifestações individuais: a
                    realidade fundamental, absoluta e universal.
                  </p>
                  <ul className="space-y-1 text-[#E2ECE6]">
                    <li>• O TODO não seria apenas uma entidade dentro do universo.</li>
                    <li>• O universo existiria dentro do TODO.</li>
                    <li>• Tudo que se manifesta estaria relacionado a essa realidade fundamental.</li>
                    <li>• Nada estaria completamente separado do princípio universal.</li>
                  </ul>
                  <p>
                    Imagine um sonho: dentro dele existem lugares, pessoas, acontecimentos e
                    experiências, mas todo aquele universo onírico acontece dentro de uma mente. O
                    Caibalion usa essa analogia (não afirmando que o universo seja literalmente um
                    sonho humano).
                  </p>
                </div>

                <div className="glass-subtile rounded-2xl p-4 sm:p-5 space-y-2.5">
                  <h4 className="font-display text-base font-bold text-[#F4F7F4]">
                    1.2. A mente individual
                  </h4>
                  <p>
                    Você possui consciência individual, pensamentos, memórias, imaginação, emoções e
                    capacidade de direcionar sua atenção. Duas pessoas podem passar pela mesma
                    situação e ter interpretações completamente diferentes: uma enxerga uma
                    oportunidade, outra enxerga uma ameaça.
                  </p>
                  <p className="font-semibold text-[#F4F7F4]">
                    Você não experimenta somente os acontecimentos. Você também experimenta a
                    interpretação que sua mente produz sobre eles.
                  </p>
                </div>

                <div className="glass-subtile rounded-2xl p-4 sm:p-5 space-y-3">
                  <h4 className="font-display text-base font-bold text-[#F4F7F4]">
                    1.3. O pensamento como ponto de partida
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                    {MENTALISM_SEQUENCE.map((s, idx) => (
                      <div
                        key={s.step}
                        className="rounded-xl border border-[#34D399]/24 bg-[#07110c]/75 p-3"
                      >
                        <p className="font-mono-num text-[10px] font-bold text-[#00FF88]">
                          0{idx + 1} · {s.step}
                        </p>
                        <p className="mt-1 text-xs text-[#E2ECE6]">{s.detail}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs">
                    Essa sequência é uma maneira prática de interpretar o Mentalismo, sem afirmar
                    que o pensamento sozinho controla os acontecimentos externos.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#00FF88]/30 bg-[#00FF88]/6 p-4 sm:p-5 space-y-2">
                  <h4 className="font-display text-base font-bold text-[#00FF88]">
                    Como aplicar na meditação — Observador da própria mente (10 min)
                  </h4>
                  <ul className="space-y-1 text-xs sm:text-sm text-[#E2ECE6]">
                    <li>• Sente-se confortavelmente e feche os olhos.</li>
                    <li>• Respire lentamente, sem forçar a respiração.</li>
                    <li>• Observe os pensamentos que surgem, sem lutar contra eles.</li>
                    <li>• Perceba que você consegue observar um pensamento sem obedecer a ele.</li>
                    <li>
                      • Quando surgir uma preocupação, reconheça: “Estou percebendo um pensamento de
                      preocupação”.
                    </li>
                    <li>• Volte a atenção para a respiração.</li>
                  </ul>
                  <p className="text-xs font-semibold text-[#FEF08A]">
                    Ensinamento: você não precisa acreditar em todos os pensamentos que aparecem na
                    sua mente.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 2. Correspondência */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => togglePrinciple(2)}
              aria-expanded={openPrinciple === 2}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div>
                <p className="font-mono-num text-xs text-[#34D399] font-semibold">Princípio 02</p>
                <p className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]">
                  2. O Princípio da Correspondência
                </p>
              </div>
              {openPrinciple === 2 ? (
                <ChevronUp className="h-5 w-5 text-[#00FF88] shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#A3B3A9] shrink-0" />
              )}
            </button>
            {openPrinciple === 2 && (
              <div className="border-t border-[#34D399]/16 p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-[#A3B3A9]">
                <p className="text-base font-bold text-[#FEF08A]">
                  “Assim como é em cima, é embaixo.”
                </p>
                <p>
                  Existem correspondências entre diferentes níveis da existência: o{' '}
                  <strong className="text-[#F4F7F4]">Macrocosmo</strong> (o universo, a natureza e
                  os grandes sistemas) e o <strong className="text-[#F4F7F4]">Microcosmo</strong>{' '}
                  (o ser humano, seus processos internos e sua organização individual).
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="glass-subtile rounded-xl p-4 space-y-1.5">
                    <h4 className="font-display text-sm font-bold text-[#F4F7F4]">
                      2.1. O ser humano como microcosmo
                    </h4>
                    <p className="text-xs sm:text-sm">
                      Assim como na natureza, você passa por ciclos de crescimento, períodos de
                      expansão e recolhimento, transformação, interdependência e reorganização.
                    </p>
                  </div>
                  <div className="glass-subtile rounded-xl p-4 space-y-1.5">
                    <h4 className="font-display text-sm font-bold text-[#F4F7F4]">
                      2.2. Mundo interno e externo
                    </h4>
                    <p className="text-xs sm:text-sm">
                      Existe uma relação entre hábitos internos e resultados externos. Pergunte-se:{' '}
                      <em className="text-[#E2ECE6]">
                        “O que na minha realidade externa está refletindo os padrões que mantenho
                        internamente?”
                      </em>
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl border border-[#00FF88]/30 bg-[#00FF88]/6 p-4 space-y-1.5">
                  <h4 className="font-display text-sm font-bold text-[#00FF88]">
                    Meditação de Correspondência (10 min)
                  </h4>
                  <p className="text-xs sm:text-sm text-[#E2ECE6]">
                    Feche os olhos, imagine seu corpo como um pequeno universo, perceba a respiração
                    como movimento contínuo, observe os pensamentos como nuvens no céu e pergunte:
                    “Quais padrões estão se repetindo na minha vida?”. Depois, escreva três padrões
                    que identificou.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 3. Vibração */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => togglePrinciple(3)}
              aria-expanded={openPrinciple === 3}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div>
                <p className="font-mono-num text-xs text-[#34D399] font-semibold">Princípio 03</p>
                <p className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]">
                  3. O Princípio da Vibração
                </p>
              </div>
              {openPrinciple === 3 ? (
                <ChevronUp className="h-5 w-5 text-[#00FF88] shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#A3B3A9] shrink-0" />
              )}
            </button>
            {openPrinciple === 3 && (
              <div className="border-t border-[#34D399]/16 p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-[#A3B3A9]">
                <p className="text-base font-bold text-[#FEF08A]">
                  “Nada está parado; tudo se move.”
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="glass-subtile rounded-xl p-4">
                    <h4 className="font-bold text-[#F4F7F4]">Vibração física</h4>
                    <p className="mt-1 text-xs sm:text-sm">
                      Movimento oscilatório, frequência e fenômenos mensuráveis da natureza.
                    </p>
                  </div>
                  <div className="glass-subtile rounded-xl p-4">
                    <h4 className="font-bold text-[#F4F7F4]">Vibração espiritual</h4>
                    <p className="mt-1 text-xs sm:text-sm">
                      Linguagem simbólica para estados de consciência, disposição emocional e
                      experiências subjetivas. Não confundir com frequência física medida em hertz.
                    </p>
                  </div>
                </div>
                <p>
                  Na vida cotidiana, seu estado interno muda seu comportamento: ansioso perde
                  concentração; tranquilo analisa melhor; motivado tem mais iniciativa; desanimado
                  adia decisões; confiante se comunica com mais clareza.
                </p>
                <div className="rounded-2xl border border-[#00FF88]/30 bg-[#00FF88]/6 p-4 space-y-1.5">
                  <h4 className="font-display text-sm font-bold text-[#00FF88]">
                    Meditação para mudança de estado (8 a 12 min)
                  </h4>
                  <p className="text-xs sm:text-sm text-[#E2ECE6]">
                    Sente-se em silêncio, respire tranquilamente, identifique seu estado emocional
                    sem julgar, relembre uma situação em que agiu com equilíbrio e confiança e
                    escolha uma atitude concreta para reproduzir hoje.
                  </p>
                  <p className="text-xs font-semibold text-[#FEF08A]">
                    Ensinamento: você pode aprender a mudar seu estado de resposta diante de uma
                    situação, mesmo quando não consegue controlar a situação em si.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 4. Polaridade */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => togglePrinciple(4)}
              aria-expanded={openPrinciple === 4}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div>
                <p className="font-mono-num text-xs text-[#34D399] font-semibold">Princípio 04</p>
                <p className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]">
                  4. O Princípio da Polaridade
                </p>
              </div>
              {openPrinciple === 4 ? (
                <ChevronUp className="h-5 w-5 text-[#00FF88] shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#A3B3A9] shrink-0" />
              )}
            </button>
            {openPrinciple === 4 && (
              <div className="border-t border-[#34D399]/16 p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-[#A3B3A9]">
                <p className="text-base font-bold text-[#FEF08A]">
                  “Tudo é duplo; tudo tem polos.”
                </p>
                <p>
                  Frio e calor, luz e escuridão, coragem e medo, confiança e insegurança, amor e
                  indiferença: os extremos muitas vezes são diferenças de grau de uma mesma escala.
                </p>
                <div className="glass-subtile rounded-xl p-4 space-y-2">
                  <h4 className="font-display text-base font-bold text-[#F4F7F4]">
                    4.1. A transmutação mental
                  </h4>
                  <p className="text-xs sm:text-sm">
                    Transmutação mental é transformar gradualmente um estado mental em outro. Por
                    exemplo, ao sentir medo de falar com um possível cliente: reconheça o medo,
                    identifique sua origem, prepare-se melhor, pratique a comunicação, enfrente
                    pequenas situações e construa confiança pela experiência.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#00FF88]/30 bg-[#00FF88]/6 p-4 space-y-1 text-xs sm:text-sm text-[#E2ECE6]">
                  <p className="font-bold text-[#00FF88]">Exercício cotidiano:</p>
                  <p>• Qual é o polo em que estou agora?</p>
                  <p>• Qual estado gostaria de desenvolver?</p>
                  <p>• Qual comportamento me aproximaria desse estado?</p>
                </div>
              </div>
            )}
          </div>

          {/* 5. Ritmo */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => togglePrinciple(5)}
              aria-expanded={openPrinciple === 5}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div>
                <p className="font-mono-num text-xs text-[#34D399] font-semibold">Princípio 05</p>
                <p className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]">
                  5. O Princípio do Ritmo
                </p>
              </div>
              {openPrinciple === 5 ? (
                <ChevronUp className="h-5 w-5 text-[#00FF88] shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#A3B3A9] shrink-0" />
              )}
            </button>
            {openPrinciple === 5 && (
              <div className="border-t border-[#34D399]/16 p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-[#A3B3A9]">
                <p className="text-base font-bold text-[#FEF08A]">
                  “Tudo tem fluxo e refluxo.”
                </p>
                <p>
                  Dia e noite, sono e vigília, estações do ano, marés, crescimento e recuperação: a
                  vida pessoal também tem ciclos. O segredo do equilíbrio é reconhecer oscilações e
                  desenvolver consistência sem comprometer seu descanso.
                </p>
                <div className="rounded-2xl border border-[#00FF88]/30 bg-[#00FF88]/6 p-4 space-y-1.5 text-xs sm:text-sm text-[#E2ECE6]">
                  <p className="font-bold text-[#00FF88]">
                    Meditação de observação dos ciclos (5 min antes de dormir):
                  </p>
                  <p>• Como foi meu dia emocionalmente?</p>
                  <p>• Em que momento tive mais energia e quando perdi a concentração?</p>
                  <p>• O que posso ajustar amanhã e estou respeitando meus descansos?</p>
                  <p className="pt-1 text-xs font-semibold text-[#FEF08A]">
                    Ensinamento: não confunda uma fase difícil com o destino definitivo da sua vida.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* 6. Causa e Efeito */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => togglePrinciple(6)}
              aria-expanded={openPrinciple === 6}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div>
                <p className="font-mono-num text-xs text-[#34D399] font-semibold">Princípio 06</p>
                <p className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]">
                  6. O Princípio de Causa e Efeito
                </p>
              </div>
              {openPrinciple === 6 ? (
                <ChevronUp className="h-5 w-5 text-[#00FF88] shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#A3B3A9] shrink-0" />
              )}
            </button>
            {openPrinciple === 6 && (
              <div className="border-t border-[#34D399]/16 p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-[#A3B3A9]">
                <p className="text-base font-bold text-[#FEF08A]">
                  “Toda causa tem seu efeito.”
                </p>
                <p>
                  Os acontecimentos estão ligados por cadeias de causas e consequências. Para
                  conquistar um resultado financeiro ou pessoal, é preciso construir uma sequência de
                  causas: conhecimento, habilidades, oportunidades, conversas, soluções, valor e
                  aprendizado.
                </p>
                <p className="font-semibold text-[#00FF88]">
                  “Estou sendo a causa das mudanças que desejo ou estou apenas esperando que elas
                  aconteçam?”
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[#34D399]/24 text-[#34D399]">
                        <th className="py-2 pr-4 font-semibold">Resultado desejado</th>
                        <th className="py-2 font-semibold">Causa que posso criar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#34D399]/12 text-[#E2ECE6]">
                      {CAUSE_EFFECT_TABLE.map((row) => (
                        <tr key={row.desired}>
                          <td className="py-2.5 pr-4">{row.desired}</td>
                          <td className="py-2.5 font-medium text-[#FEF08A]">{row.cause}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* 7. Gênero */}
          <div className="glass-panel rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => togglePrinciple(7)}
              aria-expanded={openPrinciple === 7}
              className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-4 text-left hover:bg-white/[0.02] transition-colors"
            >
              <div>
                <p className="font-mono-num text-xs text-[#34D399] font-semibold">Princípio 07</p>
                <p className="font-display text-lg sm:text-xl font-bold text-[#F4F7F4]">
                  7. O Princípio do Gênero
                </p>
              </div>
              {openPrinciple === 7 ? (
                <ChevronUp className="h-5 w-5 text-[#00FF88] shrink-0" />
              ) : (
                <ChevronDown className="h-5 w-5 text-[#A3B3A9] shrink-0" />
              )}
            </button>
            {openPrinciple === 7 && (
              <div className="border-t border-[#34D399]/16 p-5 sm:p-6 space-y-4 text-sm leading-relaxed text-[#A3B3A9]">
                <p className="text-base font-bold text-[#FEF08A]">“O gênero está em tudo.”</p>
                <p>
                  Não trata apenas de sexo biológico, mas de princípios simbólicos de criação:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="glass-subtile rounded-xl p-4">
                    <h4 className="font-bold text-[#F4F7F4]">Masculino (simbólico)</h4>
                    <p className="mt-1 text-xs sm:text-sm">
                      Iniciativa, direção, projeção e atividade.
                    </p>
                  </div>
                  <div className="glass-subtile rounded-xl p-4">
                    <h4 className="font-bold text-[#F4F7F4]">Feminino (simbólico)</h4>
                    <p className="mt-1 text-xs sm:text-sm">
                      Receptividade, desenvolvimento, acolhimento e geração.
                    </p>
                  </div>
                </div>
                <p className="text-xs font-semibold text-[#FEF08A]">
                  Ensinamento: nem tudo se resolve agindo. Algumas coisas exigem observação,
                  paciência e capacidade de receber.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 8. A relação entre os sete princípios e a consciência humana */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
        <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
          Seção 08
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
          8. A relação entre os sete princípios e a consciência humana
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[#34D399]/24 text-[#34D399]">
                <th className="py-2.5 pr-4 font-semibold">Princípio</th>
                <th className="py-2.5 font-semibold">Pergunta para sua consciência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#34D399]/12">
              {CONSCIOUSNESS_TABLE.map((row) => (
                <tr key={row.principle}>
                  <td className="py-3 pr-4 font-semibold text-[#F4F7F4] whitespace-nowrap">
                    {row.principle}
                  </td>
                  <td className="py-3 text-[#A3B3A9]">{row.question}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 9. Interactive 30-Minute Hermetic Meditation Timer + Practice (0/8) */}
      <section
        aria-labelledby="hermetic-practice-heading"
        className={`glass-panel-strong rounded-3xl p-6 sm:p-8 border space-y-6 transition-all ${
          isRunning
            ? 'border-[#00FF88]/70 shadow-[0_0_40px_rgba(0,255,136,0.22)]'
            : 'border-[#34D399]/35'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
              Seção 09 · Temporizador de 30 minutos &amp; Prática guiada
            </p>
            <h2
              id="hermetic-practice-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]"
            >
              Meditação dos sete princípios
            </h2>
            <p className="text-xs sm:text-sm text-[#A3B3A9]">
              +{MINDSET_STUDY_TIMER_XP} XP por sessão de 30 min · +{MINDSET_STUDY_STEP_XP} XP por etapa · +{MINDSET_STUDY_COMPLETE_BONUS_XP} XP ao fechar 8/8 · Sessões: {study.timerCompletedCount ?? 0}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`font-mono-num text-2xl font-extrabold ${
                isPracticeComplete ? 'text-[#FEF08A]' : 'text-[#00FF88]'
              }`}
            >
              {completedCount}/{MINDSET_STUDY_TOTAL_STEPS}
            </span>
            <button
              type="button"
              onClick={onResetPractice}
              disabled={completedCount === 0}
              className="btn-glow-secondary min-h-[42px] inline-flex items-center gap-2 rounded-xl px-4 text-xs font-semibold text-[#A3B3A9] hover:text-[#F4F7F4] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar prática</span>
            </button>
          </div>
        </div>

        {/* Embedded 30-Minute Mindfulness Meditation Timer with Circular Pie */}
        <div className="rounded-2xl border border-[#34D399]/30 bg-[#050b08]/80 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Circular Pie Countdown */}
            <div className="lg:col-span-4 flex flex-col items-center justify-center">
              <div className="relative flex h-44 w-44 items-center justify-center">
                <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
                  <defs>
                    <linearGradient id="hermetic-timer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={canCompleteTimer ? '#F59E0B' : '#10B981'} />
                      <stop offset="100%" stopColor={canCompleteTimer ? '#FEF08A' : '#00FF88'} />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="90"
                    cy="90"
                    r="76"
                    fill="rgba(4,9,7,0.85)"
                    stroke="rgba(52,211,153,0.16)"
                    strokeWidth="12"
                  />
                  <circle
                    cx="90"
                    cy="90"
                    r="76"
                    fill="none"
                    stroke="url(#hermetic-timer-grad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 76}
                    strokeDashoffset={(2 * Math.PI * 76) * (1 - timerPercent / 100)}
                    className="transition-[stroke-dashoffset] duration-500 ease-out"
                    style={{
                      filter: isRunning
                        ? 'drop-shadow(0 0 10px rgba(0,255,136,0.65))'
                        : canCompleteTimer
                          ? 'drop-shadow(0 0 10px rgba(250,204,21,0.75))'
                          : 'none',
                    }}
                  />
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.16em] text-[#34D399]">
                    Etapa {currentStage.id}/3
                  </span>
                  <span
                    className={`font-mono-num text-3xl font-extrabold mt-0.5 ${
                      canCompleteTimer ? 'text-[#FEF08A]' : 'text-[#F4F7F4]'
                    }`}
                  >
                    {formatTimerMMSS(timerRemaining)}
                  </span>
                  <span className="font-mono-num text-[10px] text-[#A3B3A9] mt-0.5">
                    {timerPercent}% concluído
                  </span>
                </div>
              </div>
            </div>

            {/* Timer Controls, Stages & Audio */}
            <div className="lg:col-span-8 space-y-4">
              {pulseBanner && (
                <div className="rounded-xl border border-[#FACC15]/55 bg-[#FACC15]/10 px-4 py-2.5 text-xs font-semibold text-[#FEF08A]">
                  {pulseBanner}
                </div>
              )}

              {/* 3 Guided Stages */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {GUIDED_STAGES.map((stage) => {
                  const isActiveStage = currentStage.id === stage.id && liveSeconds > 0;
                  const isDoneStage = liveSeconds >= stage.end;
                  return (
                    <div
                      key={stage.id}
                      className={`rounded-xl border p-3 transition-all ${
                        isDoneStage
                          ? 'border-[#FACC15]/55 bg-[#FACC15]/8'
                          : isActiveStage
                            ? 'border-[#00FF88]/70 bg-[#00FF88]/10 shadow-[0_0_16px_rgba(0,255,136,0.14)]'
                            : 'border-[#34D399]/18 bg-[#07100c]/60'
                      }`}
                    >
                      <p className="font-mono-num text-[10px] font-bold text-[#34D399]">
                        {stage.range}
                      </p>
                      <p className="mt-0.5 font-display text-xs font-bold text-[#F4F7F4]">
                        {stage.title}
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-[#A3B3A9]">{stage.focus}</p>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                {canCompleteTimer ? (
                  <button
                    type="button"
                    onClick={handleFinishTimerSession}
                    className="btn-glow-gold min-h-[46px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl px-6 text-sm font-extrabold whitespace-nowrap"
                  >
                    <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                    <span>Concluir sessão (+{MINDSET_STUDY_TIMER_XP} XP)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleTimer}
                    className={`${
                      isRunning ? 'btn-glow-secondary text-[#00FF88]' : 'btn-glow-primary'
                    } min-h-[46px] flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-xl px-6 text-sm font-bold whitespace-nowrap`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-4 w-4" aria-hidden="true" />
                        <span>Pausar</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                        <span>{liveSeconds > 0 ? 'Retomar 30 min' : 'Iniciar meditação (30:00)'}</span>
                      </>
                    )}
                  </button>
                )}

                {liveSeconds > 0 && (
                  <button
                    type="button"
                    onClick={handleResetTimerLocal}
                    className="btn-glow-icon min-h-[46px] min-w-[46px] inline-flex items-center justify-center rounded-xl text-[#A3B3A9]"
                    title="Zerar cronômetro"
                    aria-label="Zerar cronômetro dos sete princípios"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Audio Mode & Independent Volume */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#34D399]/16 pt-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {HERMETIC_AUDIO_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        unlockAudio();
                        playClickSound(soundEnabled);
                        onChangeAudioMode(m.id);
                      }}
                      className={`min-h-[36px] rounded-xl border px-3 text-xs font-semibold transition-all whitespace-nowrap ${
                        audioMode === m.id
                          ? 'border-[#00FF88]/70 bg-[#00FF88]/16 text-[#00FF88]'
                          : 'border-[#34D399]/20 bg-transparent text-[#A3B3A9] hover:text-[#F4F7F4]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2.5 min-w-[160px]">
                  {soundEnabled && audioVolume > 0 && audioMode !== 'alerts' ? (
                    <Volume2 className="h-4 w-4 text-[#00FF88] shrink-0" aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-[#A3B3A9] shrink-0" aria-hidden="true" />
                  )}
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={audioVolume}
                    disabled={audioMode === 'alerts'}
                    onChange={(e) => onChangeAudioVolume(parseFloat(e.target.value))}
                    aria-label="Volume do áudio da meditação dos sete princípios"
                    className="flex-1 h-2 rounded-full accent-[#00FF88] cursor-pointer disabled:opacity-40"
                  />
                  <span className="font-mono-num text-xs font-semibold text-[#F4F7F4] w-9 text-right">
                    {audioMode === 'alerts' ? 'OFF' : `${Math.round(audioVolume * 100)}%`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Practice Checklist 0/8 */}
        <div className="evo-progress-track h-2.5 w-full overflow-hidden rounded-full">
          <div
            className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
              completedCount > 0 ? 'evo-neon-bar-glow' : ''
            }`}
            style={{
              background: isPracticeComplete
                ? 'linear-gradient(90deg, #F59E0B 0%, #FACC15 55%, #FEF08A 100%)'
                : 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
              transform: `scaleX(${practicePercent / 100})`,
            }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {HERMETIC_PRACTICE_STEPS.map((step, idx) => {
            const done = study.completedSteps.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                aria-pressed={done}
                onClick={() => {
                  unlockAudio();
                  playToggleOnSound(soundEnabled, !done);
                  onToggleStep(step.id);
                }}
                className={`text-left rounded-2xl border p-4 transition-all duration-200 flex items-start gap-3.5 ${
                  done
                    ? 'border-[#00FF88]/65 bg-[#00FF88]/10 shadow-[0_0_20px_rgba(0,255,136,0.14)]'
                    : 'border-[#34D399]/20 bg-[#060c09]/70 hover:border-[#34D399]/45 hover:-translate-y-0.5'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    done
                      ? 'border-[#00FF88] bg-[#00FF88] text-[#050706]'
                      : 'border-[#34D399]/40 bg-transparent text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-display text-sm sm:text-base font-bold text-[#F4F7F4]">
                      0{idx + 1}. {step.title}
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold text-[#34D399]">
                      {step.duration}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#A3B3A9]">{step.instruction}</p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-relaxed text-[#A3B3A9]">
          Durante essa prática, não é necessário imaginar que você está controlando energias
          cósmicas. O objetivo é utilizar os símbolos herméticos para desenvolver atenção, reflexão
          e equilíbrio.
        </p>
      </section>

      {/* 10. Como incorporar o hermetismo na sua rotina */}
      <section className="space-y-4">
        <div>
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
            Seção 10
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
            10. Como incorporar o hermetismo na sua rotina
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {HERMETIC_ROUTINE.map((item) => (
            <div key={item.moment} className="glass-panel rounded-2xl p-4 sm:p-5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono-num text-[#34D399] font-semibold">
                <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {item.moment} — {item.law}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#E2ECE6]">{item.action}</p>
              <p className="text-xs font-medium text-[#FEF08A]">{item.question}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Os símbolos herméticos e seus significados profundos */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div>
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#34D399]">
            Seção 11
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
            11. Os símbolos herméticos e seus significados profundos
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {DEEP_SYMBOLS.map((sym) => (
            <div key={sym.name} className="glass-subtile rounded-2xl p-4 space-y-1.5">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#00FF88] shrink-0" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#F4F7F4]">{sym.name}</h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-[#A3B3A9]">{sym.meaning}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 12. O ensinamento final + Reflexão pessoal */}
      <section className="glass-panel-strong rounded-3xl p-6 sm:p-8 border border-[#FACC15]/30 space-y-6">
        <div className="space-y-2">
          <p className="font-mono-num text-xs font-semibold uppercase tracking-[0.16em] text-[#FACC15]">
            Seção 12 · Ensinamento final
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F7F4]">
            O ser humano como participante da realidade
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#A3B3A9]">
            O Caibalion não precisa ser interpretado como uma promessa de que você pode controlar o
            universo através dos pensamentos. Uma leitura mais profunda e produtiva é compreender
            que você pode desenvolver domínio sobre sua atenção, suas interpretações, suas emoções,
            suas decisões e suas ações.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FINAL_STAGES.map((stage) => (
            <div
              key={stage.code}
              className="glass-subtile rounded-2xl p-4 space-y-1.5 border-[#FACC15]/25"
            >
              <span className="font-mono-num text-xs font-bold text-[#FACC15]">{stage.code}</span>
              <h3 className="font-display text-base font-extrabold text-[#F4F7F4]">
                {stage.title}
              </h3>
              <p className="text-xs text-[#A3B3A9] leading-relaxed">{stage.description}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-[#34D399]/28 bg-[#050b08]/80 p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#00FF88]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Uma reflexão para levar consigo</span>
          </div>
          <p className="text-sm leading-relaxed text-[#E2ECE6]">
            A mente é o instrumento através do qual interpretamos a realidade. A consciência nos
            permite observar esse instrumento. A intenção direciona nossas escolhas, e nossas ações
            participam da construção do mundo que experimentamos.
          </p>
          <p className="text-sm font-semibold text-[#FEF08A]">
            “Se você pudesse observar todos os pensamentos que alimenta durante um dia inteiro,
            quantos deles estariam realmente alinhados com a realidade que deseja construir?”
          </p>

          <div className="pt-2">
            <label
              htmlFor="hermetic-reflection"
              className="block text-xs font-medium text-[#A3B3A9] mb-2"
            >
              Anotação pessoal (salva automaticamente)
            </label>
            <textarea
              id="hermetic-reflection"
              rows={3}
              value={study.dailyReflection}
              onChange={(e) => onUpdateReflection(e.target.value)}
              placeholder="Escreva aqui sua reflexão sobre os pensamentos e padrões que observou hoje..."
              className="w-full rounded-xl border border-[#34D399]/28 bg-[#050906]/90 px-4 py-3 text-sm text-[#F4F7F4] placeholder:text-[#A3B3A9]/55 focus:border-[#00FF88] focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
