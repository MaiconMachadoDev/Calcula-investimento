"use client";

import { useMemo, useState } from "react";

type ContributionMode = "unico" | "mensal";

type SimulationResult = {
  totalInvested: number;
  grossYield: number;
  irAmount: number;
  netTotal: number;
  irRate: number;
  finalBalance: number;
};

function getIrRate(months: number): number {
  const days = months * 30;
  if (days <= 180) return 0.225;
  if (days <= 360) return 0.2;
  if (days <= 720) return 0.175;
  return 0.15;
}

function annualToMonthlyRate(annualPercent: number): number {
  return Math.pow(1 + annualPercent / 100, 1 / 12) - 1;
}

function simulate(
  initialValue: number,
  months: number,
  annualRate: number,
  contributions: number[]
): SimulationResult {
  const monthlyRate = annualToMonthlyRate(annualRate);
  let balance = Math.max(0, initialValue);
  let totalInvested = Math.max(0, initialValue);

  for (let month = 0; month < months; month += 1) {
    balance *= 1 + monthlyRate;
    const contribution = Math.max(0, contributions[month] ?? 0);
    balance += contribution;
    totalInvested += contribution;
  }

  const grossYield = Math.max(0, balance - totalInvested);
  const irRate = getIrRate(months);
  const irAmount = grossYield * irRate;
  const netTotal = balance - irAmount;

  return {
    totalInvested,
    grossYield,
    irAmount,
    netTotal,
    irRate,
    finalBalance: balance,
  };
}

function formatCurrency(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function parseNumber(value: string): number {
  const normalized = value.replace(",", ".").replace(/[^\d.-]/g, "");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function resizeContributions(current: number[], months: number, fillValue = 0): number[] {
  return Array.from({ length: months }, (_, index) => current[index] ?? fillValue);
}

const MONTH_LABELS = [
  "Mês 1",
  "Mês 2",
  "Mês 3",
  "Mês 4",
  "Mês 5",
  "Mês 6",
  "Mês 7",
  "Mês 8",
  "Mês 9",
  "Mês 10",
  "Mês 11",
  "Mês 12",
];

export default function SimuladorInvestimento() {
  const [initialValue, setInitialValue] = useState("10000");
  const [months, setMonths] = useState("12");
  const [annualRate, setAnnualRate] = useState("14.15");
  const [contributionMode, setContributionMode] = useState<ContributionMode>("unico");
  const [fixedContribution, setFixedContribution] = useState("500");
  const [monthlyContributions, setMonthlyContributions] = useState<number[]>(
    Array.from({ length: 12 }, () => 500)
  );

  const monthsNumber = Math.max(0, Math.floor(parseNumber(months)));

  const contributions = useMemo(() => {
    if (contributionMode === "unico") {
      const value = parseNumber(fixedContribution);
      return Array.from({ length: monthsNumber }, () => value);
    }
    return resizeContributions(monthlyContributions, monthsNumber);
  }, [contributionMode, fixedContribution, monthlyContributions, monthsNumber]);

  const result = useMemo(
    () =>
      simulate(
        parseNumber(initialValue),
        monthsNumber,
        parseNumber(annualRate),
        contributions
      ),
    [initialValue, monthsNumber, annualRate, contributions]
  );

  function handleMonthsChange(value: string) {
    setMonths(value);
    const nextMonths = Math.max(0, Math.floor(parseNumber(value)));
    setMonthlyContributions((current) =>
      resizeContributions(current, nextMonths, parseNumber(fixedContribution))
    );
  }

  function handleContributionModeChange(mode: ContributionMode) {
    setContributionMode(mode);
    if (mode === "mensal") {
      setMonthlyContributions(
        resizeContributions(
          monthlyContributions,
          monthsNumber,
          parseNumber(fixedContribution)
        )
      );
    }
  }

  function updateMonthlyContribution(index: number, value: string) {
    setMonthlyContributions((current) => {
      const next = resizeContributions(current, monthsNumber);
      next[index] = parseNumber(value);
      return next;
    });
  }

  const inputClass =
    "w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-8 max-w-2xl">
        <p className="mb-2 text-sm font-medium tracking-wide text-emerald-700">
          Renda Fixa
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
          Simulador de Investimentos
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-600">
          Projete o crescimento do seu capital com juros compostos e imposto de
          renda pela tabela regressiva brasileira.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form
          className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-6"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-zinc-700">
                Valor Inicial (R$)
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={initialValue}
                onChange={(event) => setInitialValue(event.target.value)}
                className={inputClass}
                placeholder="10000"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-zinc-700">
                Tempo de Aplicação (meses)
              </span>
              <input
                type="number"
                min="1"
                step="1"
                value={months}
                onChange={(event) => handleMonthsChange(event.target.value)}
                className={inputClass}
                placeholder="12"
              />
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-sm font-medium text-zinc-700">
                Rendimento Anual (%)
              </span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={annualRate}
                onChange={(event) => setAnnualRate(event.target.value)}
                className={inputClass}
                placeholder="14.15"
              />
              <span className="block text-xs text-zinc-500">
                Ex.: 14,15% para simular o CDI.
              </span>
            </label>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-zinc-700">Aporte Mensal</p>
                <p className="text-xs text-zinc-500">
                  Um valor fixo por mês ou aportes diferentes a cada mês.
                </p>
              </div>

              <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-1">
                <button
                  type="button"
                  onClick={() => handleContributionModeChange("unico")}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    contributionMode === "unico"
                      ? "bg-white text-zinc-900 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-700"
                  }`}
                >
                  Valor único
                </button>
                <button
                  type="button"
                  onClick={() => handleContributionModeChange("mensal")}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    contributionMode === "mensal"
                      ? "bg-white text-zinc-900 shadow-sm"
                      : "text-zinc-500 hover:text-zinc-700"
                  }`}
                >
                  Por mês
                </button>
              </div>
            </div>

            {contributionMode === "unico" ? (
              <label className="block space-y-1.5">
                <span className="text-sm font-medium text-zinc-700">
                  Aporte mensal fixo (R$)
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={fixedContribution}
                  onChange={(event) => setFixedContribution(event.target.value)}
                  className={inputClass}
                  placeholder="500"
                />
              </label>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: monthsNumber }, (_, index) => (
                  <label key={index} className="block space-y-1.5">
                    <span className="text-xs font-medium text-zinc-600">
                      {MONTH_LABELS[index] ?? `Mês ${index + 1}`}
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={monthlyContributions[index] ?? 0}
                      onChange={(event) =>
                        updateMonthlyContribution(index, event.target.value)
                      }
                      className={inputClass}
                    />
                  </label>
                ))}
                {monthsNumber === 0 && (
                  <p className="text-sm text-zinc-500 sm:col-span-2 lg:col-span-3">
                    Informe o tempo de aplicação para editar os aportes mensais.
                  </p>
                )}
              </div>
            )}
          </div>
        </form>

        <aside className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-zinc-50 to-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-zinc-900">Resultado</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Alíquota de IR aplicada: {(result.irRate * 100).toFixed(1).replace(".", ",")}%
              {monthsNumber > 0 ? ` (${monthsNumber} meses)` : ""}
            </p>
          </div>

          <dl className="space-y-4">
            <ResultRow
              label="Valor Total Investido"
              hint="Soma do que saiu do bolso"
              value={formatCurrency(result.totalInvested)}
            />
            <ResultRow
              label="Rendimento Bruto"
              hint="Lucro antes do imposto"
              value={formatCurrency(result.grossYield)}
              accent="emerald"
            />
            <ResultRow
              label="Imposto de Renda"
              hint="Descontado no resgate"
              value={formatCurrency(result.irAmount)}
              accent="rose"
            />
            <div className="rounded-xl bg-emerald-600 px-4 py-4 text-white">
              <dt className="text-sm font-medium text-emerald-50">
                Valor Total Líquido
              </dt>
              <dd className="mt-1 text-2xl font-semibold tracking-tight">
                {formatCurrency(result.netTotal)}
              </dd>
              <p className="mt-2 text-xs text-emerald-100">
                Saldo bruto: {formatCurrency(result.finalBalance)}
              </p>
            </div>
          </dl>

          <div className="mt-6 rounded-xl border border-zinc-200 bg-white px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Tabela regressiva (IR)
            </p>
            <ul className="mt-2 space-y-1 text-xs text-zinc-600">
              <li>Até 6 meses: 22,5%</li>
              <li>De 6 meses a 1 ano: 20,0%</li>
              <li>De 1 a 2 anos: 17,5%</li>
              <li>Acima de 2 anos: 15,0%</li>
            </ul>
          </div>
        </aside>
      </div>
    </section>
  );
}

function ResultRow({
  label,
  hint,
  value,
  accent,
}: {
  label: string;
  hint: string;
  value: string;
  accent?: "emerald" | "rose";
}) {
  const valueClass =
    accent === "emerald"
      ? "text-emerald-700"
      : accent === "rose"
        ? "text-rose-600"
        : "text-zinc-900";

  return (
    <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-4">
      <div>
        <dt className="text-sm font-medium text-zinc-700">{label}</dt>
        <p className="text-xs text-zinc-500">{hint}</p>
      </div>
      <dd className={`text-right text-base font-semibold ${valueClass}`}>{value}</dd>
    </div>
  );
}
