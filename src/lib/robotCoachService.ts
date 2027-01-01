import {
  createEmptyHydrationDay,
  createEmptyMindsetDay,
  createEmptyMoneyMonth,
  createEmptySquatDay,
  createEmptyVideoDay,
  type EvolutionState,
  getLevelForXp,
  getMetaphysicsStats,
  getMindsetDayStats,
  getMonthKey,
  getSquatDayStats,
  getTodayKey,
  getVideoDayStats,
  MONEY_PRESENTATIONS_GOAL,
  type RobotSpeechEntry,
  SQUAT_TOTAL_GOAL,
  VIDEO_DAILY_GOAL,
} from './evolution';

export interface RobotCoachContext {
  state: EvolutionState;
  totalXp: number;
  now?: Date;
}

export type ExternalCoachProvider = (
  prompt: string,
  context: RobotCoachContext
) => Promise<string | null>;

let externalProvider: ExternalCoachProvider | null = null;

/**
 * Optional pluggable adapter slot for connecting an external LLM API later.
 * By default, all responses run 100% locally with zero external dependencies.
 */
export function registerExternalCoachProvider(provider: ExternalCoachProvider | null): void {
  externalProvider = provider;
}

export function getGreetingPeriod(date: Date = new Date()): 'manha' | 'tarde' | 'noite' {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'manha';
  if (h >= 12 && h < 18) return 'tarde';
  return 'noite';
}

export function createSpeechEntry(
  text: string,
  category: RobotSpeechEntry['category']
): RobotSpeechEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    category,
    timestamp: Date.now(),
  };
}

export function generateGreetingMessage(ctx: RobotCoachContext): RobotSpeechEntry {
  const period = getGreetingPeriod(ctx.now);
  const level = getLevelForXp(ctx.totalXp).current;
  const greeting =
    period === 'manha' ? 'Bom dia' : period === 'tarde' ? 'Boa tarde' : 'Boa noite';
  const metaDays = getMetaphysicsStats(ctx.state.metaphysics).days;

  if (metaDays > 0) {
    return createSpeechEntry(
      `${greeting}! Nível ${level.level} · ${level.title}. Dia ${metaDays} no seu ciclo — foco total hoje!`,
      'greeting'
    );
  }
  return createSpeechEntry(
    `${greeting}! Você está no Nível ${level.level} (${level.title}). Pronto para evoluir hoje?`,
    'greeting'
  );
}

export function generateLevelUpMessage(levelNumber: number, title: string): RobotSpeechEntry {
  return createSpeechEntry(
    `Parabéns! Nível ${levelNumber} desbloqueado: ${title}. Disciplina paga juros compostos!`,
    'celebration'
  );
}

export function generateMilestoneMessage(days: number): RobotSpeechEntry {
  return createSpeechEntry(
    `Marco épico! ${days} dias de Retenção & Kundalini. Energia e clareza em outro patamar!`,
    'celebration'
  );
}

export function collectPendingReminders(ctx: RobotCoachContext): RobotSpeechEntry[] {
  const { state } = ctx;
  const todayKey = getTodayKey(ctx.now);
  const monthKey = getMonthKey(ctx.now);

  const reminders: RobotSpeechEntry[] = [];

  const videosToday = getVideoDayStats(state.videosHistory[todayKey]);
  if (videosToday.completedCount < VIDEO_DAILY_GOAL) {
    const missing = VIDEO_DAILY_GOAL - videosToday.completedCount;
    reminders.push(
      createSpeechEntry(
        `Faltam ${missing} ${missing === 1 ? 'vídeo' : 'vídeos'} hoje para fechar a meta ${VIDEO_DAILY_GOAL}/${VIDEO_DAILY_GOAL}.`,
        'reminder'
      )
    );
  }

  const squatsToday = getSquatDayStats(state.squatsHistory[todayKey] ?? createEmptySquatDay(todayKey));
  if (squatsToday.totalReps < SQUAT_TOTAL_GOAL) {
    const missing = SQUAT_TOTAL_GOAL - squatsToday.totalReps;
    reminders.push(
      createSpeechEntry(
        `Ainda faltam ${missing} agachamentos para bater ${SQUAT_TOTAL_GOAL}/${SQUAT_TOTAL_GOAL} hoje.`,
        'reminder'
      )
    );
  }

  const month = state.moneyMonths[monthKey] ?? createEmptyMoneyMonth(monthKey);
  if (month.presentations.length < MONEY_PRESENTATIONS_GOAL) {
    const missing = MONEY_PRESENTATIONS_GOAL - month.presentations.length;
    reminders.push(
      createSpeechEntry(
        `Money: faltam ${missing} contatos para girar o ciclo de ${MONEY_PRESENTATIONS_GOAL}.`,
        'reminder'
      )
    );
  }

  const mindsetToday = getMindsetDayStats(
    state.mindsetHistory[todayKey] ?? createEmptyMindsetDay(todayKey)
  );
  if (mindsetToday.completedSessions === 0) {
    reminders.push(
      createSpeechEntry(
        'Meditação de 30 min pendente no Mindfullness. Que tal ancorar a mente agora?',
        'reminder'
      )
    );
  }

  const hydrationToday =
    state.hydrationHistory[todayKey] ??
    createEmptyHydrationDay(todayKey, state.hydrationBottleMl, state.hydrationBottleCount);
  if (hydrationToday.goalMl > 0 && hydrationToday.volumeMl < hydrationToday.goalMl) {
    const leftLiters = ((hydrationToday.goalMl - hydrationToday.volumeMl) / 1000).toLocaleString(
      'pt-BR',
      { maximumFractionDigits: 1 }
    );
    reminders.push(
      createSpeechEntry(`Hidratação em aberto: faltam ${leftLiters} L para fechar sua meta.`, 'reminder')
    );
  }

  const pendingBook = (state.books ?? []).find((b) => b.completedCount === 0);
  if (pendingBook) {
    reminders.push(
      createSpeechEntry(
        `Sugestão Mindfullness: contemple “${pendingBook.title}” (${pendingBook.theme || 'temática do livro'}) por 30 min.`,
        'book'
      )
    );
  }

  const videoStats = getVideoDayStats(state.videosHistory[todayKey] ?? createEmptyVideoDay(todayKey));
  if (reminders.length === 0 && videoStats.isComplete) {
    reminders.push(
      createSpeechEntry(
        'Todas as metas diárias concluídas! Excelente consistência — mantenha o ritmo!',
        'celebration'
      )
    );
  }

  return reminders;
}

export async function generateSmartTip(ctx: RobotCoachContext): Promise<RobotSpeechEntry> {
  if (externalProvider) {
    try {
      const custom = await externalProvider('Dê uma dica curta e energética baseada no estado do dia.', ctx);
      if (custom && custom.trim()) {
        return createSpeechEntry(custom.trim(), 'tip');
      }
    } catch {
      // Fallback smoothly to local contextual coach
    }
  }

  const pending = collectPendingReminders(ctx);
  if (pending.length > 0) {
    return pending[Math.floor(Math.random() * pending.length)];
  }

  const metaDays = getMetaphysicsStats(ctx.state.metaphysics).days;
  const tips = [
    'Micro-ações diárias superam explosões raras. Avance 1% agora!',
    'Respiração lenta antes de agir: clareza mental é vantagem injusta.',
    metaDays > 0
      ? `Dia ${metaDays} na Metafísica — canalize essa energia em criação e vendas.`
      : 'Use o Caibalion no Mind Set: pensamento, intenção, ação e resultado.',
    'O que você não mede, não evolui. Registre seu próximo bloco agora!',
  ];
  return createSpeechEntry(tips[Math.floor(Math.random() * tips.length)], 'tip');
}

export function stopBrowserVoice(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech errors
  }
}

export function speakWithBrowserVoice(
  text: string,
  options: {
    enabled: boolean;
    onStart?: () => void;
    onEnd?: () => void;
  }
): () => void {
  const estimatedMs = Math.max(2800, Math.min(8200, text.length * 62));
  let ended = false;
  let fallbackTimer: number | undefined;

  const done = () => {
    if (ended) return;
    ended = true;
    if (fallbackTimer) window.clearTimeout(fallbackTimer);
    options.onEnd?.();
  };

  options.onStart?.();
  fallbackTimer = window.setTimeout(done, estimatedMs);

  if (
    options.enabled &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window
  ) {
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.04;
      utterance.pitch = 1.02;

      const voices = window.speechSynthesis.getVoices();
      const ptVoice = voices.find((v) => v.lang.toLowerCase().startsWith('pt-br')) ??
        voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
      if (ptVoice) utterance.voice = ptVoice;

      utterance.onend = done;
      utterance.onerror = done;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Keep fallback timer so isSpeaking animation still plays smoothly
    }
  }

  return () => {
    stopBrowserVoice();
    done();
  };
}
