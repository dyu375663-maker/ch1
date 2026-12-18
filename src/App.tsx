/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AlertCircle, Calculator, CheckCircle2, TrendingUp } from 'lucide-react';

type Verdict = '목표 달성' | '목표 근접' | '목표 미달';

interface CalculationResult {
  target: number;
  current: number;
  additional: number;
  expectedTotal: number;
  verdict: Verdict;
  shortage: number;
  achievementRate: number;
}

function roundClean(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function formatManwon(value: number): string {
  return value.toLocaleString('ko-KR', { maximumFractionDigits: 2 });
}

export default function App() {
  const [targetInput, setTargetInput] = useState<string>('');
  const [currentInput, setCurrentInput] = useState<string>('');
  const [additionalInput, setAdditionalInput] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const rawValues = [targetInput, currentInput, additionalInput];
    const hasEmpty = rawValues.some((val) => val.trim() === '');

    if (hasEmpty) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const target = Number(targetInput);
    const current = Number(currentInput);
    const additional = Number(additionalInput);

    if (
      !Number.isFinite(target) ||
      !Number.isFinite(current) ||
      !Number.isFinite(additional) ||
      target < 0 ||
      current < 0 ||
      additional < 0
    ) {
      setErrorMessage('값을 확인해 주세요');
      setResult(null);
      return;
    }

    const expectedTotal = roundClean(current + additional);
    const ninetyPercentTarget = roundClean(target * 0.9);

    let verdict: Verdict;
    if (expectedTotal >= target) {
      verdict = '목표 달성';
    } else if (expectedTotal >= ninetyPercentTarget) {
      verdict = '목표 근접';
    } else {
      verdict = '목표 미달';
    }

    const shortage = verdict === '목표 달성' ? 0 : roundClean(target - expectedTotal);
    const achievementRate =
      target === 0 ? (expectedTotal > 0 ? 100 : 100) : roundClean((expectedTotal / target) * 100);

    setErrorMessage(null);
    setResult({
      target,
      current,
      additional,
      expectedTotal,
      verdict,
      shortage,
      achievementRate,
    });
  };

  const verdictStyle = (verdict: Verdict) => {
    switch (verdict) {
      case '목표 달성':
        return {
          text: 'text-emerald-700',
          surface: 'bg-emerald-50 border-emerald-200',
          barCurrent: 'bg-emerald-600',
          barAdditional: 'bg-emerald-400',
          Icon: CheckCircle2,
          description: '예상 총매출이 월 목표 매출을 달성했습니다.',
        };
      case '목표 근접':
        return {
          text: 'text-amber-700',
          surface: 'bg-amber-50 border-amber-200',
          barCurrent: 'bg-amber-600',
          barAdditional: 'bg-amber-400',
          Icon: TrendingUp,
          description: '월 목표 매출의 90% 이상에 도달했습니다.',
        };
      case '목표 미달':
        return {
          text: 'text-red-700',
          surface: 'bg-red-50 border-red-200',
          barCurrent: 'bg-red-600',
          barAdditional: 'bg-red-400',
          Icon: AlertCircle,
          description: '월 목표 매출의 90% 미만으로 추가 매출 확보가 필요합니다.',
        };
    }
  };

  const currentBarPct =
    result && result.target > 0
      ? Math.min(100, (result.current / result.target) * 100)
      : result && result.expectedTotal > 0
        ? 100
        : 0;

  const additionalBarPct =
    result && result.target > 0
      ? Math.min(100 - currentBarPct, (result.additional / result.target) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Bar: Mandatory App Title + Type on left, Creator Name on right */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            월 목표 매출 달성 판정기 (c형)
          </h1>
          <div className="text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자: 유선빈
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8 sm:py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            예상 총매출 및 목표 달성 판정
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            월 목표 매출과 현재 실적, 추가 계약 금액을 입력하면 달성 여부와 부족분을 계산합니다.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: 3 Revenue Inputs + Calculate Button */}
          <section
            aria-label="매출 입력"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6"
          >
            <form onSubmit={handleCalculate} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="target-revenue"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  월 목표 매출
                </label>
                <div className="relative">
                  <input
                    id="target-revenue"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[44px] pl-3.5 pr-14 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-num text-base text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none select-none">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="current-revenue"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  현재 달성 매출
                </label>
                <div className="relative">
                  <input
                    id="current-revenue"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[44px] pl-3.5 pr-14 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-num text-base text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none select-none">
                    만원
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="additional-revenue"
                  className="block text-sm font-semibold text-slate-800 mb-2"
                >
                  추가 계약 매출
                </label>
                <div className="relative">
                  <input
                    id="additional-revenue"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    value={additionalInput}
                    onChange={(e) => setAdditionalInput(e.target.value)}
                    placeholder="0"
                    className="w-full min-h-[44px] pl-3.5 pr-14 py-2.5 bg-white border border-slate-300 rounded-lg text-slate-900 font-num text-base text-right focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:border-blue-600 transition-colors"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-slate-500 pointer-events-none select-none">
                    만원
                  </span>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[44px] px-4 py-2.5 bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white text-sm font-semibold rounded-lg transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>계산하기</span>
              </button>
            </form>

            {/* Judgment Criteria Reference */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-500 mb-2.5">판정 기준 안내</p>
              <dl className="space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-emerald-700">목표 달성</dt>
                  <dd>예상 총매출 ≥ 월 목표 매출</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-amber-700">목표 근접</dt>
                  <dd>월 목표 매출의 90% 이상</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="font-medium text-red-700">목표 미달</dt>
                  <dd>월 목표 매출의 90% 미만</dd>
                </div>
              </dl>
            </div>
          </section>

          {/* Right Panel: Judgment Output & Revenue Breakdown */}
          <section
            aria-label="판정 결과"
            aria-live="polite"
            className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6"
          >
            {!result ? (
              <div className="py-16 text-center">
                <div className="w-11 h-11 mx-auto mb-4 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                  <Calculator className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  {errorMessage ? '입력값을 다시 확인해 주세요' : '매출 항목을 입력해 주세요'}
                </h3>
                <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
                  {errorMessage
                    ? errorMessage
                    : "월 목표 매출, 현재 달성 매출, 추가 계약 매출을 입력한 뒤 '계산하기' 버튼을 누르면 결과가 표시됩니다."}
                </p>
              </div>
            ) : (
              (() => {
                const style = verdictStyle(result.verdict);
                const VerdictIcon = style.Icon;

                return (
                  <div className="space-y-6">
                    {/* Primary Verdict & Expected Total Revenue */}
                    <div className={`p-5 rounded-lg border ${style.surface}`}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <VerdictIcon
                            className={`w-5 h-5 shrink-0 ${style.text}`}
                            aria-hidden="true"
                          />
                          <span className={`text-xl font-bold tracking-tight ${style.text}`}>
                            {result.verdict}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-slate-600 font-num">
                          목표 대비 {formatManwon(result.achievementRate)}%
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm text-slate-700">{style.description}</p>

                      {/* Shortage notice: ONLY shown when verdict !== '목표 달성' */}
                      {result.verdict !== '목표 달성' && (
                        <p className={`mt-3 pt-3 border-t border-black/10 text-sm font-semibold ${style.text}`}>
                          목표까지 {formatManwon(result.shortage)}만원 부족
                        </p>
                      )}
                    </div>

                    {/* Expected Total Revenue Highlight */}
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-5 border-b border-slate-100">
                      <div>
                        <p className="text-sm font-medium text-slate-500">예상 총매출</p>
                        <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900 font-num">
                          {formatManwon(result.expectedTotal)}만원
                        </p>
                      </div>
                      <div className="text-sm text-slate-500 sm:text-right">
                        <span>월 목표 매출 </span>
                        <span className="font-semibold text-slate-800 font-num">
                          {formatManwon(result.target)}만원
                        </span>
                      </div>
                    </div>

                    {/* Visual Progress Bar with 90% Threshold */}
                    <div>
                      <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                        <span>목표 달성 진행률</span>
                        <span className="font-num">90% 기준선</span>
                      </div>
                      <div className="relative h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
                        <div
                          className={`h-full ${style.barCurrent} transition-all duration-200`}
                          style={{ width: `${currentBarPct}%` }}
                          title={`현재 달성 매출: ${formatManwon(result.current)}만원`}
                        />
                        <div
                          className={`h-full ${style.barAdditional} transition-all duration-200`}
                          style={{ width: `${additionalBarPct}%` }}
                          title={`추가 계약 매출: ${formatManwon(result.additional)}만원`}
                        />
                        {/* 90% marker */}
                        <div
                          aria-hidden="true"
                          className="absolute top-0 bottom-0 w-0.5 bg-slate-400"
                          style={{ left: '90%' }}
                        />
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`w-2.5 h-2.5 rounded-sm ${style.barCurrent}`} />
                          현재 달성 매출
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`w-2.5 h-2.5 rounded-sm ${style.barAdditional}`} />
                          추가 계약 매출
                        </span>
                      </div>
                    </div>

                    {/* Clean Numerical Breakdown Table */}
                    <div className="pt-2">
                      <table className="w-full text-sm">
                        <tbody className="divide-y divide-slate-100">
                          <tr className="h-10">
                            <td className="text-slate-600">현재 달성 매출</td>
                            <td className="text-right font-num font-medium text-slate-900">
                              {formatManwon(result.current)}만원
                            </td>
                          </tr>
                          <tr className="h-10">
                            <td className="text-slate-600">추가 계약 매출</td>
                            <td className="text-right font-num font-medium text-slate-900">
                              + {formatManwon(result.additional)}만원
                            </td>
                          </tr>
                          <tr className="h-11 font-semibold">
                            <td className="text-slate-900">예상 총매출</td>
                            <td className="text-right font-num text-slate-900">
                              {formatManwon(result.expectedTotal)}만원
                            </td>
                          </tr>
                          <tr className="h-10">
                            <td className="text-slate-600">월 목표 매출</td>
                            <td className="text-right font-num font-medium text-slate-900">
                              {formatManwon(result.target)}만원
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })()
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
