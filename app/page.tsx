"use client";

import { useState, useMemo } from "react";

// Boerne, TX (Kendall County) combined property tax rate estimate
// Kendall County ~0.40% + Boerne ISD ~1.27% + City of Boerne ~0.37% ≈ 2.04%
const PROPERTY_TAX_RATE = 0.0204;
const ANNUAL_INSURANCE = 3000;

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCurrencyDecimal(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function parseCurrencyInput(value: string): number {
  const cleaned = value.replace(/[^0-9.]/g, "");
  return parseFloat(cleaned) || 0;
}

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  hint?: string;
}

function InputField({ label, value, onChange, prefix, suffix, placeholder, hint }: InputFieldProps) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1">
        {label}
      </label>
      {hint && <p className="text-xs text-slate-500 mb-1">{hint}</p>}
      <div className="flex rounded-lg border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white">
        {prefix && (
          <span className="flex items-center px-3 bg-slate-100 text-slate-600 text-sm font-medium border-r border-slate-300">
            {prefix}
          </span>
        )}
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 px-3 py-2.5 text-slate-900 text-sm outline-none bg-transparent"
        />
        {suffix && (
          <span className="flex items-center px-3 bg-slate-100 text-slate-600 text-sm font-medium border-l border-slate-300">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export default function Calculator() {
  const [homePrice, setHomePrice] = useState("400000");
  const [downPaymentMode, setDownPaymentMode] = useState<"amount" | "percent">("percent");
  const [downPaymentAmount, setDownPaymentAmount] = useState("80000");
  const [downPaymentPercent, setDownPaymentPercent] = useState("20");
  const [interestRate, setInterestRate] = useState("6.75");
  const [loanTerm, setLoanTerm] = useState<15 | 30>(30);

  const results = useMemo(() => {
    const price = parseCurrencyInput(homePrice);
    if (price <= 0) return null;

    let down: number;
    if (downPaymentMode === "percent") {
      const pct = parseFloat(downPaymentPercent) || 0;
      down = (pct / 100) * price;
    } else {
      down = parseCurrencyInput(downPaymentAmount);
    }

    const downPct = price > 0 ? (down / price) * 100 : 0;
    const loanAmount = Math.max(0, price - down);
    const annualRate = parseFloat(interestRate) || 0;
    const monthlyRate = annualRate / 100 / 12;
    const numPayments = loanTerm * 12;

    let monthlyPI = 0;
    if (monthlyRate > 0 && loanAmount > 0) {
      monthlyPI =
        (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, numPayments))) /
        (Math.pow(1 + monthlyRate, numPayments) - 1);
    } else if (loanAmount > 0) {
      monthlyPI = loanAmount / numPayments;
    }

    const monthlyTax = (price * PROPERTY_TAX_RATE) / 12;
    const monthlyInsurance = ANNUAL_INSURANCE / 12;
    const monthlyPMI = downPct < 20 ? (loanAmount * 0.008) / 12 : 0;
    const totalMonthly = monthlyPI + monthlyTax + monthlyInsurance + monthlyPMI;

    return {
      price,
      down,
      downPct,
      loanAmount,
      monthlyPI,
      monthlyTax,
      monthlyInsurance,
      monthlyPMI,
      totalMonthly,
      totalInterest: monthlyPI * numPayments - loanAmount,
    };
  }, [homePrice, downPaymentMode, downPaymentAmount, downPaymentPercent, interestRate, loanTerm]);

  function handleHomePriceChange(val: string) {
    setHomePrice(val);
    // Keep down payment in sync
    if (downPaymentMode === "percent") {
      const price = parseCurrencyInput(val);
      const pct = parseFloat(downPaymentPercent) || 0;
      setDownPaymentAmount(String(Math.round((pct / 100) * price)));
    } else {
      const price = parseCurrencyInput(val);
      const amount = parseCurrencyInput(downPaymentAmount);
      if (price > 0) {
        setDownPaymentPercent(((amount / price) * 100).toFixed(1));
      }
    }
  }

  function handleDownPaymentAmountChange(val: string) {
    setDownPaymentAmount(val);
    const price = parseCurrencyInput(homePrice);
    const amount = parseCurrencyInput(val);
    if (price > 0) {
      setDownPaymentPercent(((amount / price) * 100).toFixed(1));
    }
  }

  function handleDownPaymentPercentChange(val: string) {
    setDownPaymentPercent(val);
    const price = parseCurrencyInput(homePrice);
    const pct = parseFloat(val) || 0;
    setDownPaymentAmount(String(Math.round((pct / 100) * price)));
  }

  return (
    <main className="min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Home Loan Calculator</h1>
          <p className="text-slate-500 mt-2">Boerne, Texas · Estimate your monthly payment</p>
        </div>

        {/* Inputs Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-5">
          <h2 className="text-lg font-semibold text-slate-800 mb-5">Loan Details</h2>
          <div className="space-y-5">
            <InputField
              label="Home Price"
              value={homePrice}
              onChange={handleHomePriceChange}
              prefix="$"
              placeholder="400,000"
            />

            {/* Down Payment */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-sm font-semibold text-slate-700">Down Payment</label>
                <div className="flex rounded-md border border-slate-300 overflow-hidden text-xs">
                  <button
                    onClick={() => setDownPaymentMode("percent")}
                    className={`px-3 py-1 font-medium transition-colors ${
                      downPaymentMode === "percent"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    %
                  </button>
                  <button
                    onClick={() => setDownPaymentMode("amount")}
                    className={`px-3 py-1 font-medium transition-colors border-l border-slate-300 ${
                      downPaymentMode === "amount"
                        ? "bg-blue-600 text-white"
                        : "bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    $
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex rounded-lg border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white">
                  <span className="flex items-center px-3 bg-slate-100 text-slate-600 text-sm font-medium border-r border-slate-300">$</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={downPaymentAmount}
                    onChange={(e) => handleDownPaymentAmountChange(e.target.value)}
                    placeholder="80,000"
                    className="flex-1 px-3 py-2.5 text-slate-900 text-sm outline-none bg-transparent"
                  />
                </div>
                <div className="flex rounded-lg border border-slate-300 overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 bg-white">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={downPaymentPercent}
                    onChange={(e) => handleDownPaymentPercentChange(e.target.value)}
                    placeholder="20"
                    className="flex-1 px-3 py-2.5 text-slate-900 text-sm outline-none bg-transparent"
                  />
                  <span className="flex items-center px-3 bg-slate-100 text-slate-600 text-sm font-medium border-l border-slate-300">%</span>
                </div>
              </div>
              {results && results.downPct < 20 && (
                <p className="text-xs text-amber-600 mt-1.5 flex items-center gap-1">
                  <span>⚠</span> Less than 20% down — PMI included in estimate
                </p>
              )}
            </div>

            <InputField
              label="Interest Rate"
              value={interestRate}
              onChange={setInterestRate}
              suffix="%"
              placeholder="6.75"
              hint="Current 30-yr fixed rates are typically 6.5–7.5%"
            />

            {/* Loan Term */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">Loan Term</label>
              <div className="grid grid-cols-2 gap-3">
                {([30, 15] as const).map((term) => (
                  <button
                    key={term}
                    onClick={() => setLoanTerm(term)}
                    className={`py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                      loanTerm === term
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {term}-Year Fixed
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Results Card */}
        {results && results.loanAmount > 0 && (
          <div className="bg-blue-600 rounded-2xl shadow-sm p-6 text-white mb-5">
            <p className="text-blue-200 text-sm font-medium mb-1">Estimated Monthly Payment</p>
            <p className="text-5xl font-bold tracking-tight">
              {formatCurrencyDecimal(results.totalMonthly)}
            </p>
            <p className="text-blue-200 text-xs mt-2">
              Loan amount: {formatCurrency(results.loanAmount)} · {loanTerm}-yr fixed at {interestRate}%
            </p>
          </div>
        )}

        {/* Breakdown Card */}
        {results && results.loanAmount > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-5">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Monthly Payment Breakdown</h2>
            <div className="space-y-3">
              <BreakdownRow
                label="Principal & Interest"
                value={results.monthlyPI}
                color="bg-blue-500"
                total={results.totalMonthly}
              />
              <BreakdownRow
                label={`Property Tax (${(PROPERTY_TAX_RATE * 100).toFixed(2)}% est.)`}
                value={results.monthlyTax}
                color="bg-emerald-500"
                total={results.totalMonthly}
                sublabel="Kendall County + Boerne ISD + City of Boerne"
              />
              <BreakdownRow
                label="Homeowner's Insurance"
                value={results.monthlyInsurance}
                color="bg-amber-500"
                total={results.totalMonthly}
                sublabel="$3,000/year estimate"
              />
              {results.monthlyPMI > 0 && (
                <BreakdownRow
                  label="PMI (Private Mortgage Insurance)"
                  value={results.monthlyPMI}
                  color="bg-red-400"
                  total={results.totalMonthly}
                  sublabel="Removed when you reach 20% equity"
                />
              )}
              <div className="border-t border-slate-200 pt-3 mt-3 flex justify-between items-center">
                <span className="font-semibold text-slate-800">Total Monthly</span>
                <span className="font-bold text-slate-900 text-lg">
                  {formatCurrencyDecimal(results.totalMonthly)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Loan Summary Card */}
        {results && results.loanAmount > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-5">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Loan Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <SummaryItem label="Home Price" value={formatCurrency(results.price)} />
              <SummaryItem label="Down Payment" value={`${formatCurrency(results.down)} (${results.downPct.toFixed(1)}%)`} />
              <SummaryItem label="Loan Amount" value={formatCurrency(results.loanAmount)} />
              <SummaryItem label="Total Interest Paid" value={formatCurrency(results.totalInterest)} />
              <SummaryItem
                label="Total Cost of Loan"
                value={formatCurrency(results.monthlyPI * loanTerm * 12)}
              />
              <SummaryItem
                label="P&I Payoff Date"
                value={getPayoffDate(loanTerm)}
              />
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-center text-xs text-slate-400 pb-8">
          This calculator provides estimates only. Property tax rate is estimated at {(PROPERTY_TAX_RATE * 100).toFixed(2)}% based on Boerne, TX
          city limits (Kendall County + Boerne ISD + City of Boerne combined rate). Actual rates may vary.
          Consult a licensed mortgage professional for personalized advice.
        </p>
      </div>
    </main>
  );
}

function BreakdownRow({
  label,
  value,
  color,
  total,
  sublabel,
}: {
  label: string;
  value: number;
  color: string;
  total: number;
  sublabel?: string;
}) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between items-start mb-1">
        <div>
          <span className="text-sm text-slate-700 font-medium">{label}</span>
          {sublabel && <p className="text-xs text-slate-400">{sublabel}</p>}
        </div>
        <span className="text-sm font-semibold text-slate-800 ml-4 shrink-0">
          {formatCurrencyDecimal(value)}/mo
        </span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-50 rounded-xl p-3">
      <p className="text-xs text-slate-500 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function getPayoffDate(termYears: number): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() + termYears);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
