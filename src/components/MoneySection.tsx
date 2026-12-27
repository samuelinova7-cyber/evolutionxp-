import {
  Check,
  Minus,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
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
} from '../lib/evolution';

interface MoneySectionProps {
  moneyMonths: Record<string, MoneyMonthRecord>;
  exchangeRates: ExchangeRates;
  totalMoneyXp: number;
  onToggleApproach: (monthKey: string, num: number) => void;
  onQuickAddApproaches: (monthKey: string, amount: number) => void;
  onAddPresentation: (monthKey: string, note: string) => void;
  onRemoveLastPresentation: (monthKey: string) => void;
  onDeletePresentation: (monthKey: string, id: string) => void;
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
  onToggleApproach,
  onQuickAddApproaches,
  onAddPresentation,
  onRemoveLastPresentation,
  onDeletePresentation,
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

  // Closing form state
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
    if (!Number.isFinite(usd) || usd <= 0 || !Number.isFinite(eur) || eur <= 0) return;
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
      setFormError('Informe o nome do cliente ou empresa.');
      return;
    }
    if (!service.trim()) {
      setFormError('Informe o serviço ou produto vendido.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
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

  // Monthly 12-month chart data
  const yearMonths = MONTH_NAMES_PT.map((name, idx) => {
    const key = getMonthKeyForYearMonth(selectedYear, idx);
    const rec = moneyMonths[key] ?? createEmptyMoneyMonth(key);
    const fin = getMonthFinancials(rec, exchangeRates);
    return {
      idx,
      key,
      name,
      short: MONTH_SHORT_PT[idx],
      rec,
      fin,
    };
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
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#9AA69D]">
          <span className="font-semibold text-[#12B76A]">Pilar 04</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">FINANCIAL TRACKER</span>
        </div>

        <div className="mt-3 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight text-[#F4F7F4]">
              MONEY DASHBOARD
            </h1>
            <p className="mt-2.5 text-base sm:text-[17px] text-[#9AA69D]">
              Build your wealth. Master your discipline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Selecionar mês"
              value={selectedMonthIndex}
              onChange={(e) => setSelectedMonthIndex(Number(e.target.value))}
              className="min-h-[44px] rounded-xl border border-[#26332A] bg-[#101612] px-3.5 text-xs sm:text-sm font-semibold text-[#F4F7F4] focus:border-[#39FF14] focus:outline-none"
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
              className="min-h-[44px] rounded-xl border border-[#26332A] bg-[#101612] px-3.5 text-xs sm:text-sm font-mono-num font-semibold text-[#F4F7F4] focus:border-[#39FF14] focus:outline-none"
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
              className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-[#26332A] bg-[#101612] px-3.5 text-xs font-semibold text-[#9AA69D] transition-colors hover:border-[#12B76A]/60 hover:text-[#F4F7F4] whitespace-nowrap"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Cotações</span>
            </button>
          </div>
        </div>

        {/* Editable Exchange Rates Drawer */}
        {showRatesEditor && (
          <form
            onSubmit={handleSaveRates}
            className="mt-5 rounded-2xl border border-[#12B76A]/40 bg-[#151D17] p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end animate-evo-fade-up"
          >
            <div>
              <label htmlFor="rate-usd" className="block text-xs text-[#9AA69D] mb-1.5">
                1 USD em BRL (R$)
              </label>
              <input
                id="rate-usd"
                type="number"
                step="0.01"
                min="0.01"
                value={draftUsd}
                onChange={(e) => setDraftUsd(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm font-mono-num text-[#F4F7F4] focus:border-[#39FF14] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="rate-eur" className="block text-xs text-[#9AA69D] mb-1.5">
                1 EUR em BRL (R$)
              </label>
              <input
                id="rate-eur"
                type="number"
                step="0.01"
                min="0.01"
                value={draftEur}
                onChange={(e) => setDraftEur(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm font-mono-num text-[#F4F7F4] focus:border-[#39FF14] focus:outline-none"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 min-h-[44px] rounded-xl bg-[#39FF14] px-4 text-sm font-bold text-[#050706] hover:bg-[#52FF2E]"
              >
                Salvar
              </button>
              <button
                type="button"
                onClick={() => setShowRatesEditor(false)}
                className="min-h-[44px] rounded-xl border border-[#26332A] bg-[#101612] px-4 text-xs font-semibold text-[#9AA69D] hover:text-[#F4F7F4]"
              >
                Fechar
              </button>
            </div>
          </form>
        )}

        {/* Monthly Revenue Goal Card */}
        <div className="mt-6 rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#9AA69D]">
                Meta financeira mensal · {MONTH_NAMES_PT[selectedMonthIndex]} {selectedYear}
              </p>
              <p className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F4F7F4] font-mono-num">
                {formatCurrency(monthRecord.goalBrl, 'BRL')}
              </p>
              <p className="mt-1 text-sm text-[#9AA69D]">
                <span className="font-mono-num font-semibold text-[#39FF14]">
                  {formatCurrency(stats.consolidatedBrl, 'BRL')}
                </span>{' '}
                conquistados (consolidado)
              </p>
            </div>

            <div className="text-left md:text-right">
              <p className="font-mono-num text-2xl sm:text-3xl font-bold text-[#39FF14]">
                {stats.rawGoalPercent}%
              </p>
              <p className="text-xs text-[#9AA69D]">da meta mensal</p>
            </div>
          </div>

          <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-[#151D17] ring-1 ring-[#26332A]/70">
            <div
              className={`h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                stats.goalPercent > 0 ? 'evo-neon-bar-glow' : ''
              }`}
              style={{
                background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
                transform: `scaleX(${stats.goalPercent / 100})`,
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-[#9AA69D]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num">
              <span>
                Recebido:{' '}
                <strong className="text-[#39FF14]">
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
                <strong className="text-[#9AA69D]">
                  {formatCurrency(stats.pendingBrl, 'BRL')}
                </strong>
              </span>
            </div>
            <span className="font-mono-num text-[11px]">
              Cotação: 1 USD = R$ {exchangeRates.USD.toFixed(2).replace('.', ',')} · 1 EUR = R${' '}
              {exchangeRates.EUR.toFixed(2).replace('.', ',')}
            </span>
          </div>
        </div>

        {/* 3 Currency Revenue Cards */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA69D]">
              <span className="font-mono-num font-bold text-[#12B76A]">BRL</span>
              <span>Receita</span>
            </div>
            <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
              {formatCurrencyShort(stats.brl, 'BRL')}
            </p>
          </div>
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA69D]">
              <span className="font-mono-num font-bold text-[#12B76A]">USD</span>
              <span>Receita</span>
            </div>
            <p className="mt-2 font-mono-num text-2xl sm:text-[26px] font-bold text-[#F4F7F4]">
              {formatCurrencyShort(stats.usd, 'USD')}
            </p>
          </div>
          <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5">
            <div className="flex items-center justify-between text-xs text-[#9AA69D]">
              <span className="font-mono-num font-bold text-[#12B76A]">EUR</span>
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
            <p className="text-xs font-mono-num text-[#12B76A] font-semibold">
              Etapa 01 · APPROACHES · +{MONEY_XP_APPROACHES} XP
            </p>
            <h2
              id="approaches-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F4F7F4]"
            >
              100 abordagens comerciais
            </h2>
            <p className="mt-1 text-sm text-[#9AA69D]">
              Toque em cada número para marcar ou desmarcar individualmente.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onQuickAddApproaches(selectedMonthKey, 1)}
              disabled={stats.approachCount >= MONEY_APPROACHES_GOAL}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#39FF14] px-4 text-xs sm:text-sm font-bold text-[#050706] hover:bg-[#52FF2E] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>+1</span>
            </button>
            <button
              type="button"
              onClick={() => onQuickAddApproaches(selectedMonthKey, 5)}
              disabled={stats.approachCount >= MONEY_APPROACHES_GOAL}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-[#12B76A]/60 bg-[#151D17] px-4 text-xs sm:text-sm font-bold text-[#F4F7F4] hover:border-[#39FF14] hover:text-[#39FF14] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>+5</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 text-xs">
            <span className="font-semibold text-[#F4F7F4]">DAILY SALES ACTIVITY</span>
            <span className="font-mono-num text-sm font-bold text-[#39FF14]">
              {stats.approachCount}/{MONEY_APPROACHES_GOAL}{' '}
              <span className="text-[#9AA69D] font-normal">({approachPercent}%)</span>
            </span>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#151D17]">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
                transform: `scaleX(${approachPercent / 100})`,
              }}
            />
          </div>

          {/* Interactive 1–100 checklist grid */}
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
                  className={`min-h-[40px] sm:min-h-[42px] rounded-lg border font-mono-num text-xs font-semibold transition-all duration-150 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                    checked
                      ? 'border-[#39FF14]/70 bg-[#39FF14] text-[#050706] font-bold'
                      : 'border-[#26332A] bg-[#151D17] text-[#9AA69D] hover:border-[#12B76A]/60 hover:text-[#F4F7F4]'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Etapa 02 — PRESENTATIONS (50) */}
      <section aria-labelledby="presentations-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono-num text-[#12B76A] font-semibold">
              Etapa 02 · PRESENTATIONS · +{MONEY_XP_PRESENTATIONS} XP
            </p>
            <h2
              id="presentations-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F4F7F4]"
            >
              50 apresentações comerciais
            </h2>
          </div>
          <span className="font-mono-num text-xs text-[#9AA69D]">
            Faltam {Math.max(0, MONEY_PRESENTATIONS_GOAL - stats.presentationCount)} apresentações
          </span>
        </div>

        <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-5xl font-extrabold font-mono-num text-[#F4F7F4]">
                {stats.presentationCount}
              </span>
              <span className="font-mono-num text-xl text-[#9AA69D]">
                /{MONEY_PRESENTATIONS_GOAL}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onAddPresentation(selectedMonthKey, '')}
                disabled={stats.presentationCount >= MONEY_PRESENTATIONS_GOAL}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#39FF14] px-4 text-xs sm:text-sm font-bold text-[#050706] hover:bg-[#52FF2E] disabled:opacity-40"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Registrar apresentação</span>
              </button>
              <button
                type="button"
                onClick={() => onRemoveLastPresentation(selectedMonthKey)}
                disabled={stats.presentationCount <= 0}
                aria-label="Remover última apresentação"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#26332A] bg-[#151D17] text-[#9AA69D] hover:text-[#F4F7F4] disabled:opacity-35"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#151D17]">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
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
              className="flex-1 min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm text-[#F4F7F4] placeholder:text-[#9AA69D]/60 focus:border-[#39FF14] focus:outline-none"
            />
            <button
              type="submit"
              disabled={stats.presentationCount >= MONEY_PRESENTATIONS_GOAL}
              className="min-h-[44px] rounded-xl border border-[#12B76A]/60 bg-[#151D17] px-4 text-xs sm:text-sm font-bold text-[#F4F7F4] hover:border-[#39FF14] hover:text-[#39FF14] disabled:opacity-40 whitespace-nowrap"
            >
              Salvar no histórico
            </button>
          </form>

          {monthRecord.presentations.length > 0 && (
            <div className="divide-y divide-[#26332A]/70 border-t border-[#26332A]/70 max-h-56 overflow-y-auto">
              {[...monthRecord.presentations].reverse().map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-xs"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-mono-num text-[#9AA69D] mr-2.5">{p.date}</span>
                    <span className="text-[#F4F7F4]">{p.note || 'Apresentação comercial'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePresentation(selectedMonthKey, p.id)}
                    aria-label="Excluir apresentação"
                    className="p-2 text-[#9AA69D]/60 hover:text-[#FF6B6B] shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Etapa 03 — CLOSINGS (50 vendas fechadas) */}
      <section aria-labelledby="closings-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-mono-num text-[#12B76A] font-semibold">
              Etapa 03 · CLOSINGS · +{MONEY_XP_CLOSINGS} XP
            </p>
            <h2
              id="closings-heading"
              className="mt-1 font-display text-2xl font-bold text-[#F4F7F4]"
            >
              50 fechamentos
            </h2>
          </div>
          <span className="font-mono-num text-sm font-bold text-[#39FF14]">
            {stats.closingCount}/{MONEY_CLOSINGS_GOAL}{' '}
            <span className="text-xs font-normal text-[#9AA69D]">({closingPercent}%)</span>
          </span>
        </div>

        <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6 space-y-6">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#151D17]">
            <div
              className="h-full w-full origin-left rounded-full transition-transform duration-300"
              style={{
                background: 'linear-gradient(90deg, #12B76A 0%, #39FF14 100%)',
                transform: `scaleX(${closingPercent / 100})`,
              }}
            />
          </div>

          <form onSubmit={handleAddClosingSubmit} className="space-y-4">
            <p className="text-sm font-semibold text-[#F4F7F4]">Registrar venda fechada</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor="closing-client" className="block text-xs text-[#9AA69D] mb-1">
                  Cliente ou empresa
                </label>
                <input
                  id="closing-client"
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="Ex.: Clínica Alfa"
                  className="w-full min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm text-[#F4F7F4] placeholder:text-[#9AA69D]/60 focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="closing-service" className="block text-xs text-[#9AA69D] mb-1">
                  Serviço ou produto
                </label>
                <input
                  id="closing-service"
                  type="text"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  placeholder="Ex.: Consultoria mensal"
                  className="w-full min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm text-[#F4F7F4] placeholder:text-[#9AA69D]/60 focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="closing-amount" className="block text-xs text-[#9AA69D] mb-1">
                  Valor da venda
                </label>
                <div className="flex gap-2">
                  <select
                    aria-label="Moeda da venda"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as Currency)}
                    className="min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-2.5 text-xs font-mono-num font-bold text-[#F4F7F4] focus:border-[#39FF14] focus:outline-none"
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
                    className="flex-1 min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm font-mono-num text-[#F4F7F4] placeholder:text-[#9AA69D]/60 focus:border-[#39FF14] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="closing-date" className="block text-xs text-[#9AA69D] mb-1">
                  Data do fechamento
                </label>
                <input
                  id="closing-date"
                  type="date"
                  value={closingDate}
                  onChange={(e) => setClosingDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm font-mono-num text-[#F4F7F4] focus:border-[#39FF14] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="closing-status" className="block text-xs text-[#9AA69D] mb-1">
                  Status do pagamento
                </label>
                <select
                  id="closing-status"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full min-h-[44px] rounded-xl border border-[#26332A] bg-[#050706] px-3.5 text-sm text-[#F4F7F4] focus:border-[#39FF14] focus:outline-none"
                >
                  <option value="recebido">Recebido</option>
                  <option value="parcial">Parcial</option>
                  <option value="pendente">Pendente</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-[#39FF14] px-5 text-sm font-bold text-[#050706] hover:bg-[#52FF2E] evo-neon-glow transition-all active:scale-[0.98]"
                >
                  Registrar venda
                </button>
              </div>
            </div>
            {formError && <p className="text-xs text-[#FF6B6B]">{formError}</p>}
          </form>

          {/* Closings Table / List */}
          {monthRecord.closings.length > 0 ? (
            <div className="overflow-x-auto border-t border-[#26332A]/70 pt-3">
              <table className="w-full text-left text-xs sm:text-sm min-w-[620px]">
                <thead className="text-[11px] text-[#9AA69D] border-b border-[#26332A]/70">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Cliente</th>
                    <th className="py-2.5 pr-4 font-medium">Serviço</th>
                    <th className="py-2.5 pr-4 font-medium">Data</th>
                    <th className="py-2.5 pr-4 font-medium">Valor</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26332A]/60">
                  {[...monthRecord.closings].reverse().map((c) => {
                    const eqBrl =
                      c.currency !== 'BRL' ? convertToBrl(c.amount, c.currency, exchangeRates) : null;
                    return (
                      <tr key={c.id}>
                        <td className="py-3 pr-4 font-semibold text-[#F4F7F4]">{c.client}</td>
                        <td className="py-3 pr-4 text-[#9AA69D]">{c.service}</td>
                        <td className="py-3 pr-4 font-mono-num text-[#9AA69D]">{c.date}</td>
                        <td className="py-3 pr-4 font-mono-num">
                          <span className="font-bold text-[#F4F7F4]">
                            {formatCurrency(c.amount, c.currency)}
                          </span>
                          {eqBrl !== null && (
                            <span className="block text-[11px] text-[#9AA69D]">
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
                                ? 'text-[#39FF14]'
                                : c.status === 'parcial'
                                  ? 'text-[#F4F7F4]'
                                  : 'text-[#9AA69D]'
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
                            className="p-2 text-[#9AA69D]/60 hover:text-[#FF6B6B]"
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
            <p className="border-t border-[#26332A]/70 pt-4 text-xs text-[#9AA69D]">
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
          <p className="mt-1 text-sm text-[#9AA69D]">
            Relação entre metas configuradas e resultados realizados no mês.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6 space-y-5">
            {/* Funnel stage 1 */}
            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#F4F7F4]">Topo · Abordagens</span>
                <span className="font-mono-num text-[#9AA69D]">
                  {stats.approachCount} / {MONEY_APPROACHES_GOAL} ({approachPercent}%)
                </span>
              </div>
              <div className="mt-2 h-8 w-full overflow-hidden rounded-xl bg-[#151D17] flex items-center">
                <div
                  className="h-full rounded-xl transition-all duration-300"
                  style={{
                    width: `${Math.max(stats.approachCount > 0 ? 4 : 0, approachPercent)}%`,
                    background: 'linear-gradient(90deg, #12B76A, #39FF14)',
                  }}
                />
              </div>
            </div>

            {/* Funnel stage 2 */}
            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#F4F7F4]">Meio · Apresentações</span>
                <span className="font-mono-num text-[#9AA69D]">
                  {stats.presentationCount} / {MONEY_PRESENTATIONS_GOAL} ({presentationPercent}%)
                </span>
              </div>
              <div className="mt-2 mx-auto h-8 w-[84%] overflow-hidden rounded-xl bg-[#151D17] flex items-center">
                <div
                  className="h-full rounded-xl transition-all duration-300"
                  style={{
                    width: `${Math.max(stats.presentationCount > 0 ? 4 : 0, presentationPercent)}%`,
                    background: 'linear-gradient(90deg, #12B76A, #39FF14)',
                  }}
                />
              </div>
            </div>

            {/* Funnel stage 3 */}
            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#F4F7F4]">Fundo · Fechamentos</span>
                <span className="font-mono-num text-[#9AA69D]">
                  {stats.closingCount} / {MONEY_CLOSINGS_GOAL} ({closingPercent}%)
                </span>
              </div>
              <div className="mt-2 mx-auto h-8 w-[66%] overflow-hidden rounded-xl bg-[#151D17] flex items-center">
                <div
                  className="h-full rounded-xl transition-all duration-300"
                  style={{
                    width: `${Math.max(stats.closingCount > 0 ? 4 : 0, closingPercent)}%`,
                    background: 'linear-gradient(90deg, #12B76A, #39FF14)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Conversion metrics */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">Abordagem → Apresentação</p>
              <p className="mt-2 font-mono-num text-2xl font-bold text-[#39FF14]">
                {stats.approachToPresentationRate}%
              </p>
            </div>
            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">Apresentação → Fechamento</p>
              <p className="mt-2 font-mono-num text-2xl font-bold text-[#39FF14]">
                {stats.presentationToClosingRate}%
              </p>
            </div>
            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">Ticket médio</p>
              <p className="mt-2 font-mono-num text-xl font-bold text-[#F4F7F4]">
                {formatCurrency(stats.avgTicketBrl, 'BRL')}
              </p>
            </div>
            <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-4 sm:p-5">
              <p className="text-xs text-[#9AA69D]">XP do Money</p>
              <p className="mt-2 font-mono-num text-xl font-bold text-[#F4F7F4]">
                {totalMoneyXp} <span className="text-xs font-medium text-[#9AA69D]">XP</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 12-Month Calendar & Revenue Evolution Chart */}
      <section aria-labelledby="monthly-chart-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2
              id="monthly-chart-heading"
              className="font-display text-2xl font-bold text-[#F4F7F4]"
            >
              Controle financeiro anual ({selectedYear})
            </h2>
            <p className="mt-1 text-sm text-[#9AA69D]">
              Meta de R$ 5.000,00 por mês. Clique em qualquer mês para inspecionar ou registrar.
            </p>
          </div>
        </div>

        {/* 12-month Bar Chart */}
        <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6">
          <div className="relative h-48 grid grid-cols-12 gap-1.5 sm:gap-2.5 items-end pt-6">
            {/* Goal reference line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#39FF14]/35"
              style={{
                bottom: `calc(24px + ${Math.round((MONEY_MONTHLY_GOAL_BRL / maxChartRevenue) * 100) * 0.72}%)`,
              }}
            >
              <span className="absolute -top-5 right-0 font-mono-num text-[10px] text-[#39FF14]/80">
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
                  <div className="w-full max-w-[36px] flex-1 rounded-lg bg-[#151D17] overflow-hidden flex items-end">
                    <div
                      className="w-full rounded-lg transition-all duration-300"
                      style={{
                        height: `${m.fin.consolidatedBrl > 0 ? Math.max(8, barPct) : 0}%`,
                        background: metGoal
                          ? '#39FF14'
                          : isSelected
                            ? 'linear-gradient(180deg, #39FF14, #12B76A)'
                            : '#12B76A',
                      }}
                    />
                  </div>
                  <span
                    className={`font-mono-num text-[10px] sm:text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? 'text-[#39FF14]'
                        : m.key === currentMonthKey
                          ? 'text-[#F4F7F4]'
                          : 'text-[#9AA69D] group-hover:text-[#F4F7F4]'
                    }`}
                  >
                    {m.short}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-month Grid Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {yearMonths.map((m) => {
            const isSelected = m.idx === selectedMonthIndex;
            const metGoal = m.fin.consolidatedBrl >= MONEY_MONTHLY_GOAL_BRL;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelectedMonthIndex(m.idx)}
                className={`text-left rounded-2xl border p-4 transition-colors focus-visible:outline-2 focus-visible:outline-[#39FF14] ${
                  isSelected
                    ? 'border-[#39FF14]/60 bg-[#151D17]'
                    : 'border-[#26332A] bg-[#101612] hover:border-[#12B76A]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-display font-bold text-[#F4F7F4]">{m.name}</span>
                  <span className={`font-mono-num font-bold ${metGoal ? 'text-[#39FF14]' : 'text-[#9AA69D]'}`}>
                    {m.fin.rawGoalPercent}%
                  </span>
                </div>
                <p className="mt-2 font-mono-num text-base font-bold text-[#F4F7F4]">
                  {formatCurrencyShort(m.fin.consolidatedBrl, 'BRL')}
                </p>
                <p className="mt-1 font-mono-num text-[11px] text-[#9AA69D]">
                  {m.fin.approachCount}a · {m.fin.presentationCount}p · {m.fin.closingCount}f
                </p>
              </button>
            );
          })}
        </div>

        {/* Money XP Rewards Status */}
        <div className="rounded-2xl border border-[#26332A] bg-[#101612] p-5 sm:p-6">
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
                className={`rounded-xl border px-3.5 py-3 flex items-center justify-between gap-2 ${
                  reward.done
                    ? 'border-[#39FF14]/45 bg-[#151D17] text-[#39FF14]'
                    : 'border-[#26332A] bg-[#151D17]/50 text-[#9AA69D]'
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
