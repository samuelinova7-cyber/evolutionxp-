import {
  Check,
  ChevronDown,
  ChevronUp,
  History,
  Minus,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { playErrorSound } from '../lib/audio';
import {
  type ClosingEntry,
  convertToBrl,
  createEmptyMoneyMonth,
  type Currency,
  type ExchangeRates,
  formatCurrency,
  formatCurrencyShort,
  getMonthFinancials,
  getMonthKey,
  getMonthKeyForYearMonth,
  getTodayKey,
  MONEY_APPROACHES_GOAL,
  MONEY_CLOSINGS_GOAL,
  MONEY_MONTHLY_GOAL_BRL,
  MONEY_PRESENTATIONS_GOAL,
  MONEY_XP_APPROACHES,
  MONEY_XP_CLOSINGS,
  MONEY_XP_PRESENTATIONS,
  MONEY_XP_REVENUE_GOAL,
  type MoneyMonthRecord,
  MONTH_NAMES_PT,
  MONTH_SHORT_PT,
  type PaymentStatus,
  PILLAR_VIDEOS,
} from '../lib/evolution';
import { PillarVideoBadge } from './PillarVideoBadge';

interface MoneySectionProps {
  moneyMonths: Record<string, MoneyMonthRecord>;
  exchangeRates: ExchangeRates;
  totalMoneyXp: number;
  soundEnabled: boolean;
  onToggleApproach: (monthKey: string, num: number) => void;
  onQuickAddApproaches: (monthKey: string, amount: number) => void;
  onResetApproaches: (monthKey: string) => void;
  onAddPresentation: (monthKey: string, note: string) => void;
  onRemoveLastPresentation: (monthKey: string) => void;
  onDeletePresentation: (monthKey: string, id: string) => void;
  onResetContacts: (monthKey: string) => void;
  onAddClosing: (monthKey: string, entry: Omit<ClosingEntry, 'id' | 'timestamp'>) => void;
  onCycleClosingStatus: (monthKey: string, id: string) => void;
  onDeleteClosing: (monthKey: string, id: string) => void;
  onUpdateExchangeRates: (rates: ExchangeRates) => void;
}

const APPROACH_NUMBERS = Array.from({ length: MONEY_APPROACHES_GOAL }, (_, i) => i + 1);

const STATUS_LABELS: Record<PaymentStatus, string> = {
  pendente: 'Pendente',
  parcial: 'Parcial',
  recebido: 'Recebido',
};

export function MoneySection({
  moneyMonths,
  exchangeRates,
  totalMoneyXp,
  soundEnabled,
  onToggleApproach,
  onQuickAddApproaches,
  onResetApproaches,
  onAddPresentation,
  onRemoveLastPresentation,
  onDeletePresentation,
  onResetContacts,
  onAddClosing,
  onCycleClosingStatus,
  onDeleteClosing,
  onUpdateExchangeRates,
}: MoneySectionProps) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(now.getMonth());
  const selectedMonthKey = getMonthKeyForYearMonth(selectedYear, selectedMonthIndex);
  const monthRecord = moneyMonths[selectedMonthKey] ?? createEmptyMoneyMonth(selectedMonthKey);
  const stats = getMonthFinancials(monthRecord, exchangeRates);

  const [showRatesEditor, setShowRatesEditor] = useState(false);
  const [draftUsd, setDraftUsd] = useState(String(exchangeRates.USD));
  const [draftEur, setDraftEur] = useState(String(exchangeRates.EUR));

  const [presentationNote, setPresentationNote] = useState('');
  const [approachCyclesExpanded, setApproachCyclesExpanded] = useState(false);
  const [cyclesExpanded, setCyclesExpanded] = useState(false);

  const [client, setClient] = useState('');
  const [service, setService] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [currency, setCurrency] = useState<Currency>('BRL');
  const [closingDate, setClosingDate] = useState(getTodayKey());
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('recebido');
  const [formError, setFormError] = useState('');

  const handleSaveRates = (e: React.FormEvent) => {
    e.preventDefault();
    const usd = parseFloat(draftUsd.replace(',', '.'));
    const eur = parseFloat(draftEur.replace(',', '.'));
    if (!Number.isFinite(usd) || usd <= 0 || !Number.isFinite(eur) || eur <= 0) {
      playErrorSound(soundEnabled);
      return;
    }
    onUpdateExchangeRates({ USD: usd, EUR: eur });
    setShowRatesEditor(false);
  };

  const handleAddPresentationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddPresentation(selectedMonthKey, presentationNote.trim());
    setPresentationNote('');
  };

  const handleAddClosingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amountInput.replace(',', '.'));
    if (!client.trim()) {
      playErrorSound(soundEnabled);
      setFormError('Informe o nome do cliente ou empresa.');
      return;
    }
    if (!service.trim()) {
      playErrorSound(soundEnabled);
      setFormError('Informe o serviço ou produto vendido.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      playErrorSound(soundEnabled);
      setFormError('Informe um valor válido maior que zero.');
      return;
    }
    setFormError('');
    onAddClosing(selectedMonthKey, {
      client: client.trim(),
      service: service.trim(),
      amount: parsedAmount,
      currency,
      date: closingDate || getTodayKey(),
      status: paymentStatus,
    });
    setClient('');
    setService('');
    setAmountInput('');
  };

  const yearMonths = MONTH_NAMES_PT.map((name, idx) => {
    const key = getMonthKeyForYearMonth(selectedYear, idx);
    const rec = moneyMonths[key] ?? createEmptyMoneyMonth(key);
    const fin = getMonthFinancials(rec, exchangeRates);
    return { idx, key, name, short: MONTH_SHORT_PT[idx], rec, fin };
  });

  const maxChartRevenue = Math.max(
    MONEY_MONTHLY_GOAL_BRL,
    ...yearMonths.map((m) => m.fin.consolidatedBrl)
  );
  const currentMonthKey = getMonthKey(now);

  const approachPercent = Math.min(
    100,
    Math.round((stats.approachCount / MONEY_APPROACHES_GOAL) * 100)
  );
  const presentationPercent = Math.min(
    100,
    Math.round((stats.presentationCount / MONEY_PRESENTATIONS_GOAL) * 100)
  );
  const closingPercent = Math.min(
    100,
    Math.round((stats.closingCount / MONEY_CLOSINGS_GOAL) * 100)
  );

  return (
    <div className="space-y-12">
      {/* Header & Financial Tracker */}
      <section className="pt-2">
        <div className="flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A3B3A9]">
            <span className="font-semibold text-[#34D399]">Pilar 04</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">FINANCIAL TRACKER</span>
          </div>

          <PillarVideoBadge
            src={PILLAR_VIDEOS.money}
            label="Money"
            className="mt-5 h-32 w-32 sm:h-36 sm:w-36 shadow-[0_0_34px_rgba(0,255,136,0.28)]"
          />

          <h1 className="mt-5 font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F7F4]">
            MONEY DASHBOARD
          </h1>
          <p className="mt-2.5 text-base sm:text-[17px] text-[#A3B3A9]">
            Build your wealth. Master your discipline.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            <select
              aria-label="Selecionar mês"
              value={selectedMonthIndex}
              onChange={(e) => setSelectedMonthIndex(Number(e.target.value))}
              className="glass-input min-h-[44px] rounded-xl px-3.5 text-xs sm:text-sm font-semibold"
            >
              {MONTH_NAMES_PT.map((name, idx) => (
                <option key={name} value={idx}>
                  {name} {selectedYear}
                </option>
              ))}
            </select>

            <select
              aria-label="Selecionar ano"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="glass-input min-h-[44px] rounded-xl px-3.5 text-xs sm:text-sm font-mono-num font-semibold"
            >
              {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setDraftUsd(String(exchangeRates.USD));
                setDraftEur(String(exchangeRates.EUR));
                setShowRatesEditor((v) => !v);
              }}
              className="btn-glow-secondary min-h-[44px] inline-flex items-center gap-2 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Cotações</span>
            </button>
          </div>
        </div>

        {showRatesEditor && (
          <form
            onSubmit={handleSaveRates}
            className="glass-panel-strong mt-5 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end animate-evo-fade-up"
          >
            <div>
              <label htmlFor="rate-usd" className="block text-xs text-[#A3B3A9] mb-1.5">
                1 USD em BRL (R$)
              </label>
              <input
                id="rate-usd"
                type="number"
                step="0.01"
                min="0.01"
                value={draftUsd}
                onChange={(e) => setDraftUsd(e.target.value)}
                className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm font-mono-num"
              />
            </div>
            <div>
              <label htmlFor="rate-eur" className="block text-xs text-[#A3B3A9] mb-1.5">
                1 EUR em BRL (R$)
              </label>
              <input
                id="rate-eur"
                type="number"
                step="0.01"
                min="0.01"
                value={draftEur}
                onChange={(e) => setDraftEur(e.target.value)}
                className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm font-mono-num"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="btn-glow-primary flex-1 min-h-[44px] rounded-xl px-4 text-sm font-bold"
              >
                Salvar
              </button>
              <button
                type="button"
                onClick={() => setShowRatesEditor(false)}
                className="btn-glow-secondary min-h-[44px] rounded-xl px-4 text-xs font-semibold text-[#A3B3A9]"
              >
                Fechar
              </button>
            </div>
          </form>
        )}

        {/* Monthly Revenue Goal Card */}
        <div className="glass-panel-strong mt-6 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#A3B3A9]">
                Meta financeira mensal · {MONTH_NAMES_PT[selectedMonthIndex]} {selectedYear}
              </p>
              <p className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F4F7F4] font-mono-num">
                {formatCurrency(monthRecord.goalBrl, 'BRL')}
              </p>
              <p className="mt-1 text-sm text-[#A3B3A9]">
                <span className="font-mono-num font-semibold text-[#00FF88]">
                  {formatCurrency(stats.consolidatedBrl, 'BRL')}
                </span>{' '}
                conquistados (consolidado)
              </p>
            </div>

            <div className="text-left md:text-right">
              <p
                className="font-mono-num text-2xl sm:text-3xl font-bold text-[#00FF88]"
                style={{ textShadow: '0 0 18px rgba(0, 255, 136, 0.35)' }}
              >
                {stats.rawGoalPercent}%
              </p>
              <p className="text-xs text-[#A3B3A9]">da meta mensal</p>
            </div>
          </div>

          <div className="evo-progress-track mt-5 h-3 w-full overflow-hidden rounded-full">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                stats.goalPercent > 0 ? 'evo-neon-bar-glow' : ''
              }`}
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 48%, #00FF88 100%)',
                transform: `scaleX(${stats.goalPercent / 100})`,
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-[#A3B3A9]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num">
              <span>
                Recebido:{' '}
                <strong className="text-[#00FF88]">
                  {formatCurrency(stats.receivedBrl, 'BRL')}
                </strong>
              </span>
              <span>
                Parcial:{' '}
                <strong className="text-[#F4F7F4]">
                  {formatCurrency(stats.partialBrl, 'BRL')}
                </strong>
              </span>
              <span>
                Pendente:{' '}
                <strong className="text-[#A3B3A9]">
                  {formatCurrency(stats.pendingBrl, 'BRL')}
                </strong>
              </span>
            </div>
            <span className="font-mono-num text-[11px]">
              Cotação: 1 USD = R$ {exchangeRates.USD.toFixed(2).replace('.', ',')} · 1 EUR = R${' '}
              {exchangeRates.EUR.toFixed(2).replace('.', ',')}
            </span>
          </div>

          <div className="mt-4 border-t border-[#34D399]/18 pt-3.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono-num text-[#A3B3A9]">
            <span className="font-sans font-semibold text-[#34D399]">Atividade de hoje:</span>
            <span>
              <strong className="text-[#F4F7F4]">{stats.approachesToday}</strong> abordagens
            </span>
            <span>
              <strong className="text-[#F4F7F4]">{stats.presentationsToday}</strong> apresentações
            </span>
            <span>
              <strong className="text-[#00FF88]">{stats.closingsToday}</strong> fechamentos
            </span>
          </div>
        </div>

        {/* 3 Currency Revenue Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="glass-info rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A3B3A9]">
              <span className="font-mono-num font-bold text-[#34D399]">BRL</span>
              <span>Receita</span>
            </div>
            <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
              {formatCurrencyShort(stats.brl, 'BRL')}
            </p>
          </div>
          <div className="glass-info rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A3B3A9]">
              <span className="font-mono-num font-bold text-[#34D399]">USD</span>
              <span>Receita</span>
            </div>
            <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
              {formatCurrencyShort(stats.usd, 'USD')}
            </p>
          </div>
          <div className="glass-info rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#A3B3A9]">
              <span className="font-mono-num font-bold text-[#34D399]">EUR</span>
              <span>Receita</span>
            </div>
            <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
              {formatCurrencyShort(stats.eur, 'EUR')}
            </p>
          </div>
        </div>
      </section>

      {/* Etapa 01 — APPROACHES (100 Checklist) */}
      <section aria-labelledby="approaches-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono-num text-[#34D399] font-semibold">
              Etapa 01 · APPROACHES · +{MONEY_XP_APPROACHES} XP
            </p>
            <h2
              id="approaches-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F4F7F4]"
            >
              100 abordagens comerciais
            </h2>
            <p className="mt-1 text-sm text-[#A3B3A9]">
              Toque em cada número para marcar ou desmarcar individualmente.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onQuickAddApproaches(selectedMonthKey, 1)}
              disabled={stats.approachCount >= MONEY_APPROACHES_GOAL}
              className="btn-glow-primary min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>+1</span>
            </button>
            <button
              type="button"
              onClick={() => onQuickAddApproaches(selectedMonthKey, 5)}
              disabled={stats.approachCount >= MONEY_APPROACHES_GOAL}
              className="btn-glow-secondary min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-4 text-xs sm:text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>+5</span>
            </button>
            <button
              type="button"
              disabled={stats.approachCount <= 0}
              onClick={() => {
                onResetApproaches(selectedMonthKey);
                setApproachCyclesExpanded(true);
              }}
              title="Salva a contagem atual no Histórico de Ciclos e zera para uma nova rodada (XP e nível mantidos)"
              className="glass-interactive min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#34D399]/35 px-3.5 text-xs font-semibold text-[#A3B3A9] hover:text-[#00FF88] hover:border-[#00FF88]/60 hover:shadow-[0_0_16px_rgba(0,255,136,0.22)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resetar Abordagens</span>
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="font-semibold text-[#F4F7F4]">DAILY SALES ACTIVITY</span>
            <span className="font-mono-num text-sm font-bold text-[#00FF88]">
              {stats.approachCount}/{MONEY_APPROACHES_GOAL}{' '}
              <span className="text-[#A3B3A9] font-normal">({approachPercent}%)</span>
            </span>
          </div>

          <div className="evo-progress-track mt-3 h-2 w-full overflow-hidden rounded-full">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${approachPercent / 100})`,
              }}
            />
          </div>

          <div className="mt-5 grid grid-cols-5 sm:grid-cols-10 gap-2">
            {APPROACH_NUMBERS.map((num) => {
              const checked = monthRecord.approaches.includes(num);
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onToggleApproach(selectedMonthKey, num)}
                  aria-pressed={checked}
                  aria-label={`Abordagem ${num} ${checked ? 'concluída' : 'pendente'}`}
                  className={`min-h-[40px] sm:min-h-[42px] rounded-lg border font-mono-num text-xs font-semibold transition-all duration-150 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-[#00FF88] ${
                    checked
                      ? 'border-[#00FF88]/80 bg-[#00FF88] text-[#03120B] font-bold shadow-[0_0_12px_rgba(0,255,136,0.38)]'
                      : 'border-[#34D399]/20 bg-[#0c1612]/65 text-[#A3B3A9] hover:border-[#00FF88]/60 hover:text-[#00FF88]'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>

          {/* Collapsible Approach Cycle History */}
          <div className="mt-5 border-t border-[#34D399]/18 pt-4">
            <button
              type="button"
              onClick={() => setApproachCyclesExpanded((prev) => !prev)}
              aria-expanded={approachCyclesExpanded}
              className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#F4F7F4] bg-[#0a1410]/55 border border-[#34D399]/20 hover:border-[#00FF88]/45 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <History className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                <span>Histórico de Ciclos</span>
                <span className="font-mono-num text-[11px] font-medium text-[#A3B3A9]">
                  ({(monthRecord.approachCycles ?? []).length})
                </span>
              </span>
              {approachCyclesExpanded ? (
                <ChevronUp className="h-4 w-4 text-[#A3B3A9]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#A3B3A9]" aria-hidden="true" />
              )}
            </button>

            {approachCyclesExpanded && (
              <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-0.5">
                {(monthRecord.approachCycles ?? []).length > 0 ? (
                  [...(monthRecord.approachCycles ?? [])].reverse().map((cycle) => {
                    const [yyyy, mm, dd] = cycle.date.split('-');
                    const displayDate = dd && mm && yyyy ? `${dd}/${mm}/${yyyy}` : cycle.date;
                    const hitFull = cycle.completedCount >= cycle.goal;
                    return (
                      <div
                        key={cycle.id}
                        className={`glass-subtile rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                          hitFull ? 'border-[#FACC15]/45' : 'border-[#34D399]/18'
                        }`}
                      >
                        <span
                          className={`font-semibold ${
                            hitFull ? 'text-[#FEF08A]' : 'text-[#F4F7F4]'
                          }`}
                        >
                          {cycle.completedCount}/{cycle.goal} abordagens salvas no histórico
                        </span>
                        <span className="font-mono-num text-[11px] text-[#A3B3A9]">
                          {displayDate} · {cycle.time}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="px-2 py-2 text-xs text-[#A3B3A9]">
                    Nenhum ciclo salvo ainda. Ao clicar em &ldquo;Resetar Abordagens&rdquo;, a
                    contagem atual fica salva aqui enquanto seu XP e nível permanecem intactos.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Etapa 02 — PRESENTATIONS / CONTATOS (50) */}
      <section aria-labelledby="presentations-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono-num text-[#34D399] font-semibold">
              Etapa 02 · CONTATOS &amp; PRESENTATIONS · +{MONEY_XP_PRESENTATIONS} XP
            </p>
            <h2
              id="presentations-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F4F7F4]"
            >
              50 apresentações comerciais
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono-num text-xs text-[#A3B3A9]">
              Faltam {Math.max(0, MONEY_PRESENTATIONS_GOAL - stats.presentationCount)} contatos
            </span>
            <button
              type="button"
              disabled={stats.presentationCount <= 0}
              onClick={() => {
                onResetContacts(selectedMonthKey);
                setCyclesExpanded(true);
              }}
              title="Salva a contagem atual no Histórico de Ciclos e zera para uma nova rodada (XP e nível mantidos)"
              className="glass-interactive min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#34D399]/35 px-3 text-xs font-semibold text-[#A3B3A9] hover:text-[#00FF88] hover:border-[#00FF88]/60 hover:shadow-[0_0_16px_rgba(0,255,136,0.22)] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap transition-all"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resetar Contatos</span>
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-extrabold font-mono-num text-[#F4F7F4]">
                {stats.presentationCount}
              </span>
              <span className="font-mono-num text-xl text-[#A3B3A9]">
                /{MONEY_PRESENTATIONS_GOAL}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onAddPresentation(selectedMonthKey, '')}
                disabled={stats.presentationCount >= MONEY_PRESENTATIONS_GOAL}
                className="btn-glow-primary min-h-[44px] inline-flex items-center gap-1.5 rounded-xl px-4 text-xs sm:text-sm font-bold disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Registrar apresentação</span>
              </button>
              <button
                type="button"
                onClick={() => onRemoveLastPresentation(selectedMonthKey)}
                disabled={stats.presentationCount <= 0}
                aria-label="Remover última apresentação"
                className="btn-glow-icon min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-[#A3B3A9] disabled:opacity-35"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="evo-progress-track h-2.5 w-full overflow-hidden rounded-full">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${presentationPercent / 100})`,
              }}
            />
          </div>

          <form onSubmit={handleAddPresentationSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={presentationNote}
              onChange={(e) => setPresentationNote(e.target.value)}
              placeholder="Cliente ou observação opcional (ex.: Empresa X)"
              className="glass-input flex-1 min-h-[44px] rounded-xl px-3.5 text-sm placeholder:text-[#A3B3A9]/60"
            />
            <button
              type="submit"
              disabled={stats.presentationCount >= MONEY_PRESENTATIONS_GOAL}
              className="btn-glow-secondary min-h-[44px] rounded-xl px-4 text-xs sm:text-sm font-bold disabled:opacity-40 whitespace-nowrap"
            >
              Salvar no histórico
            </button>
          </form>

          {monthRecord.presentations.length > 0 && (
            <div className="divide-y divide-[#34D399]/16 border-t border-[#34D399]/18 max-h-56 overflow-y-auto">
              {[...monthRecord.presentations].reverse().map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-mono-num text-[#A3B3A9] mr-2.5">{p.date}</span>
                    <span className="text-[#F4F7F4]">{p.note || 'Apresentação comercial'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePresentation(selectedMonthKey, p.id)}
                    aria-label="Excluir apresentação"
                    className="p-2 text-[#A3B3A9]/60 hover:text-[#FF6B6B] shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Collapsible Cycle History */}
          <div className="border-t border-[#34D399]/18 pt-4">
            <button
              type="button"
              onClick={() => setCyclesExpanded((prev) => !prev)}
              aria-expanded={cyclesExpanded}
              className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#F4F7F4] bg-[#0a1410]/55 border border-[#34D399]/20 hover:border-[#00FF88]/45 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <History className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                <span>Histórico de Ciclos</span>
                <span className="font-mono-num text-[11px] font-medium text-[#A3B3A9]">
                  ({(monthRecord.contactCycles ?? []).length})
                </span>
              </span>
              {cyclesExpanded ? (
                <ChevronUp className="h-4 w-4 text-[#A3B3A9]" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#A3B3A9]" aria-hidden="true" />
              )}
            </button>

            {cyclesExpanded && (
              <div className="mt-3 space-y-2 max-h-56 overflow-y-auto pr-0.5">
                {(monthRecord.contactCycles ?? []).length > 0 ? (
                  [...(monthRecord.contactCycles ?? [])].reverse().map((cycle) => {
                    const [yyyy, mm, dd] = cycle.date.split('-');
                    const displayDate = dd && mm && yyyy ? `${dd}/${mm}/${yyyy}` : cycle.date;
                    const hitFull = cycle.completedCount >= cycle.goal;
                    return (
                      <div
                        key={cycle.id}
                        className={`glass-subtile rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                          hitFull ? 'border-[#FACC15]/45' : 'border-[#34D399]/18'
                        }`}
                      >
                        <span
                          className={`font-semibold ${
                            hitFull ? 'text-[#FEF08A]' : 'text-[#F4F7F4]'
                          }`}
                        >
                          {cycle.completedCount}/{cycle.goal} contatos salvos no histórico
                        </span>
                        <span className="font-mono-num text-[11px] text-[#A3B3A9]">
                          {displayDate} · {cycle.time}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="px-2 py-2 text-xs text-[#A3B3A9]">
                    Nenhum ciclo salvo ainda. Ao clicar em &ldquo;Resetar Contatos&rdquo;, o registro
                    atual fica salvo aqui enquanto seu XP e nível permanecem intactos.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Etapa 03 — CLOSINGS (50 vendas fechadas) */}
      <section aria-labelledby="closings-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono-num text-[#34D399] font-semibold">
              Etapa 03 · CLOSINGS · +{MONEY_XP_CLOSINGS} XP
            </p>
            <h2
              id="closings-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F4F7F4]"
            >
              50 fechamentos
            </h2>
          </div>
          <span className="font-mono-num text-sm font-bold text-[#00FF88]">
            {stats.closingCount}/{MONEY_CLOSINGS_GOAL}{' '}
            <span className="text-xs font-normal text-[#A3B3A9]">({closingPercent}%)</span>
          </span>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="evo-progress-track h-2.5 w-full overflow-hidden rounded-full">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, #10B981 0%, #34D399 50%, #00FF88 100%)',
                transform: `scaleX(${closingPercent / 100})`,
              }}
            />
          </div>

          <form onSubmit={handleAddClosingSubmit} className="space-y-4">
            <p className="text-sm font-semibold text-[#F4F7F4]">Registrar venda fechada</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor="closing-client" className="block text-xs text-[#A3B3A9] mb-1">
                  Cliente ou empresa
                </label>
                <input
                  id="closing-client"
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="Ex.: Clínica Alfa"
                  className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm placeholder:text-[#A3B3A9]/60"
                />
              </div>

              <div>
                <label htmlFor="closing-service" className="block text-xs text-[#A3B3A9] mb-1">
                  Serviço ou produto
                </label>
                <input
                  id="closing-service"
                  type="text"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder="Ex.: Consultoria mensal"
                  className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm placeholder:text-[#A3B3A9]/60"
                />
              </div>

              <div>
                <label htmlFor="closing-amount" className="block text-xs text-[#A3B3A9] mb-1">
                  Valor da venda
                </label>
                <div className="flex gap-2">
                  <select
                    aria-label="Moeda da venda"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="glass-input min-h-[44px] rounded-xl px-2.5 text-xs font-mono-num font-bold"
                  >
                    <option value="BRL">BRL</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                  <input
                    id="closing-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    placeholder="1500.00"
                    className="glass-input flex-1 min-h-[44px] rounded-xl px-3.5 text-sm font-mono-num placeholder:text-[#A3B3A9]/60"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="closing-date" className="block text-xs text-[#A3B3A9] mb-1">
                  Data do fechamento
                </label>
                <input
                  id="closing-date"
                  type="date"
                  value={closingDate}
                  onChange={(e) => setClosingDate(e.target.value)}
                  className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm font-mono-num"
                />
              </div>

              <div>
                <label htmlFor="closing-status" className="block text-xs text-[#A3B3A9] mb-1">
                  Status do pagamento
                </label>
                <select
                  id="closing-status"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="glass-input w-full min-h-[44px] rounded-xl px-3.5 text-sm"
                >
                  <option value="recebido">Recebido</option>
                  <option value="parcial">Parcial</option>
                  <option value="pendente">Pendente</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="btn-glow-primary w-full min-h-[44px] rounded-xl px-5 text-sm font-bold"
                >
                  Registrar venda
                </button>
              </div>
            </div>
            {formError && <p className="text-xs text-[#FF6B6B]">{formError}</p>}
          </form>

          {monthRecord.closings.length > 0 ? (
            <div className="overflow-x-auto border-t border-[#34D399]/18 pt-3">
              <table className="w-full text-left text-xs sm:text-sm min-w-[620px]">
                <thead className="text-[11px] text-[#A3B3A9] border-b border-[#34D399]/18">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Cliente</th>
                    <th className="py-2.5 pr-4 font-medium">Serviço</th>
                    <th className="py-2.5 pr-4 font-medium">Data</th>
                    <th className="py-2.5 pr-4 font-medium">Valor</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#34D399]/14">
                  {[...monthRecord.closings].reverse().map((c) => {
                    const eqBrl =
                      c.currency !== 'BRL' ? convertToBrl(c.amount, c.currency, exchangeRates) : null;
                    return (
                      <tr key={c.id}>
                        <td className="py-3 pr-4 font-semibold text-[#F4F7F4]">{c.client}</td>
                        <td className="py-3 pr-4 text-[#A3B3A9]">{c.service}</td>
                        <td className="py-3 pr-4 font-mono-num text-[#A3B3A9]">{c.date}</td>
                        <td className="py-3 pr-4 font-mono-num">
                          <span className="font-bold text-[#F4F7F4]">
                            {formatCurrency(c.amount, c.currency)}
                          </span>
                          {eqBrl !== null && (
                            <span className="block text-[11px] text-[#A3B3A9]">
                              ≈ {formatCurrency(eqBrl, 'BRL')}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <button
                            type="button"
                            onClick={() => onCycleClosingStatus(selectedMonthKey, c.id)}
                            title="Toque para alternar status"
                            className={`text-xs font-semibold underline-offset-4 hover:underline ${
                              c.status === 'recebido'
                                ? 'text-[#00FF88]'
                                : c.status === 'parcial'
                                  ? 'text-[#F4F7F4]'
                                  : 'text-[#A3B3A9]'
                            }`}
                          >
                            {STATUS_LABELS[c.status]}
                          </button>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteClosing(selectedMonthKey, c.id)}
                            aria-label={`Excluir venda de ${c.client}`}
                            className="p-2 text-[#A3B3A9]/60 hover:text-[#FF6B6B]"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="border-t border-[#34D399]/18 pt-4 text-xs text-[#A3B3A9]">
              Nenhum fechamento registrado em {MONTH_NAMES_PT[selectedMonthIndex]} ainda.
            </p>
          )}
        </div>
      </section>

      {/* Sales Funnel */}
      <section aria-labelledby="funnel-heading" className="space-y-5">
        <div>
          <h2 id="funnel-heading" className="font-display text-2xl font-bold text-[#F4F7F4]">
            Funil comercial
          </h2>
          <p className="mt-1 text-sm text-[#A3B3A9]">
            Relação entre metas configuradas e resultados realizados no mês.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="glass-panel lg:col-span-7 rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#F4F7F4]">Topo · Abordagens</span>
                <span className="font-mono-num text-[#A3B3A9]">
                  {stats.approachCount} / {MONEY_APPROACHES_GOAL} ({approachPercent}%)
                </span>
              </div>
              <div className="evo-progress-track mt-2 h-8 w-full overflow-hidden rounded-xl flex items-center">
                <div
                  className="h-full rounded-xl transition-all duration-300"
                  style={{
                    width: `${Math.max(stats.approachCount > 0 ? 4 : 0, approachPercent)}%`,
                    background: 'linear-gradient(90deg, #10B981, #34D399, #00FF88)',
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#F4F7F4]">Meio · Apresentações</span>
                <span className="font-mono-num text-[#A3B3A9]">
                  {stats.presentationCount} / {MONEY_PRESENTATIONS_GOAL} ({presentationPercent}%)
                </span>
              </div>
              <div className="evo-progress-track mt-2 mx-auto h-8 w-[84%] overflow-hidden rounded-xl flex items-center">
                <div
                  className="h-full rounded-xl transition-all duration-300"
                  style={{
                    width: `${Math.max(stats.presentationCount > 0 ? 4 : 0, presentationPercent)}%`,
                    background: 'linear-gradient(90deg, #10B981, #34D399, #00FF88)',
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#F4F7F4]">Fundo · Fechamentos</span>
                <span className="font-mono-num text-[#A3B3A9]">
                  {stats.closingCount} / {MONEY_CLOSINGS_GOAL} ({closingPercent}%)
                </span>
              </div>
              <div className="evo-progress-track mt-2 mx-auto h-8 w-[66%] overflow-hidden rounded-xl flex items-center">
                <div
                  className="h-full rounded-xl transition-all duration-300"
                  style={{
                    width: `${Math.max(stats.closingCount > 0 ? 4 : 0, closingPercent)}%`,
                    background: 'linear-gradient(90deg, #10B981, #34D399, #00FF88)',
                  }}
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="glass-info rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-[#A3B3A9]">Abordagem → Apresentação</p>
              <p className="mt-2 font-mono-num text-2xl font-bold text-[#00FF88]">
                {stats.approachToPresentationRate}%
              </p>
            </div>
            <div className="glass-info rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-[#A3B3A9]">Apresentação → Fechamento</p>
              <p className="mt-2 font-mono-num text-2xl font-bold text-[#00FF88]">
                {stats.presentationToClosingRate}%
              </p>
            </div>
            <div className="glass-info rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-[#A3B3A9]">Ticket médio</p>
              <p className="mt-2 font-mono-num text-xl font-bold text-[#F4F7F4]">
                {formatCurrency(stats.avgTicketBrl, 'BRL')}
              </p>
            </div>
            <div className="glass-info rounded-2xl p-4 sm:p-5">
              <p className="text-xs text-[#A3B3A9]">XP do Money</p>
              <p className="mt-2 font-mono-num text-xl font-bold text-[#F4F7F4]">
                {totalMoneyXp} <span className="text-xs font-medium text-[#A3B3A9]">XP</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 12-Month Calendar & Chart */}
      <section aria-labelledby="monthly-chart-heading" className="space-y-5">
        <div>
          <h2
            id="monthly-chart-heading"
            className="font-display text-2xl font-bold text-[#F4F7F4]"
          >
            Controle financeiro anual ({selectedYear})
          </h2>
          <p className="mt-1 text-sm text-[#A3B3A9]">
            Meta de R$ 5.000,00 por mês. Clique em qualquer mês para inspecionar ou registrar.
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <div className="relative h-48 grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end pt-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#00FF88]/40"
              style={{
                bottom: `calc(24px + ${Math.round((MONEY_MONTHLY_GOAL_BRL / maxChartRevenue) * 100) * 0.72}%)`,
              }}
            >
              <span className="absolute -top-5 right-0 font-mono-num text-[10px] text-[#00FF88]/85">
                Meta R$ 5k
              </span>
            </div>

            {yearMonths.map((m) => {
              const barPct =
                maxChartRevenue > 0
                  ? Math.min(100, Math.round((m.fin.consolidatedBrl / maxChartRevenue) * 100))
                  : 0;
              const isSelected = m.idx === selectedMonthIndex;
              const metGoal = m.fin.consolidatedBrl >= MONEY_MONTHLY_GOAL_BRL;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setSelectedMonthIndex(m.idx)}
                  title={`${m.name}: ${formatCurrency(m.fin.consolidatedBrl, 'BRL')}`}
                  className="flex flex-col items-center gap-2 h-full justify-end group focus-visible:outline-none"
                >
                  <div className="evo-progress-track w-full max-w-[36px] flex-1 rounded-lg overflow-hidden flex items-end">
                    <div
                      className="w-full rounded-lg transition-all duration-300"
                      style={{
                        height: `${m.fin.consolidatedBrl > 0 ? Math.max(8, barPct) : 0}%`,
                        background: metGoal
                          ? '#00FF88'
                          : isSelected
                            ? 'linear-gradient(180deg, #00FF88, #10B981)'
                            : '#10B981',
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono-num text-[10px] sm:text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? 'text-[#00FF88]'
                        : m.key === currentMonthKey
                          ? 'text-[#F4F7F4]'
                          : 'text-[#A3B3A9] group-hover:text-[#F4F7F4]'
                    }`}
                  >
                    {m.short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {yearMonths.map((m) => {
            const isSelected = m.idx === selectedMonthIndex;
            const metGoal = m.fin.consolidatedBrl >= MONEY_MONTHLY_GOAL_BRL;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelectedMonthIndex(m.idx)}
                className={`text-left rounded-2xl p-4 transition-all focus-visible:outline-2 focus-visible:outline-[#00FF88] ${
                  isSelected ? 'glass-panel-strong' : 'glass-interactive'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-display font-bold text-[#F4F7F4]">{m.name}</span>
                  <span
                    className={`font-mono-num font-bold ${
                      metGoal ? 'text-[#00FF88]' : 'text-[#A3B3A9]'
                    }`}
                  >
                    {m.fin.rawGoalPercent}%
                  </span>
                </div>
                <p className="mt-2 font-mono-num text-base font-bold text-[#F4F7F4]">
                  {formatCurrencyShort(m.fin.consolidatedBrl, 'BRL')}
                </p>
                <p className="mt-1 font-mono-num text-[11px] text-[#A3B3A9]">
                  {m.fin.approachCount}a · {m.fin.presentationCount}p · {m.fin.closingCount}f
                </p>
              </button>
            );
          })}
        </div>

        <div className="glass-panel rounded-2xl p-5 sm:p-6">
          <p className="text-sm font-semibold text-[#F4F7F4]">
            Recompensas XP de {MONTH_NAMES_PT[selectedMonthIndex]}
          </p>
          <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              { label: '100 abordagens', xp: MONEY_XP_APPROACHES, done: monthRecord.xpAwarded.approaches },
              { label: '50 apresentações', xp: MONEY_XP_PRESENTATIONS, done: monthRecord.xpAwarded.presentations },
              { label: '50 fechamentos', xp: MONEY_XP_CLOSINGS, done: monthRecord.xpAwarded.closings },
              { label: 'R$ 5.000 no mês', xp: MONEY_XP_REVENUE_GOAL, done: monthRecord.xpAwarded.revenueGoal },
            ].map((reward) => (
              <div
                key={reward.label}
                className={`glass-subtile rounded-xl px-3.5 py-3 flex items-center justify-between gap-2 ${
                  reward.done ? 'border-[#00FF88]/55 text-[#00FF88]' : 'text-[#A3B3A9]'
                }`}
              >
                <span className="truncate">{reward.label}</span>
                <span className="font-mono-num font-bold shrink-0 inline-flex items-center gap-1">
                  {reward.done && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  +{reward.xp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
