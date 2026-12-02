'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Lock,
  Check,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from 'lucide-react';

export interface OverviewFaqItem {
  question: string;
  answer: string;
  highlight?: string;
}

interface OverviewSectionProps {
  boundaries: {
    perTransferLimit: number;
    dailyLimit: number;
    annualQuota: number;
    defaultCurrency: string;
  };
  faqItems: OverviewFaqItem[];
  expandedFaq: number | null;
  onToggleFaq: (idx: number) => void;
  onNavigateTab: (tab: 'home' | 'chat' | 'dashboard' | 'audit') => void;
}

export function OverviewSection({
  boundaries,
  faqItems,
  expandedFaq,
  onToggleFaq,
  onNavigateTab,
}: OverviewSectionProps) {
  return (
    <div className="space-y-12">
      <section className="bg-white border border-[#111827]/[0.08] rounded-2xl p-6 sm:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="font-mono text-xs text-[#525B6E] flex items-center gap-2">
              <span>BDT ──▶ USD / CNY / GBP / EUR</span>
              <span>·</span>
              <span>FinTechathon 2026</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-medium tracking-[-0.02em] text-[#111827] leading-[1.08]">
              Send foreign university tuition from Bangladesh with hard safety limits
            </h1>

            <p className="text-base sm:text-lg text-[#4B5565] max-w-xl leading-relaxed">
              Compare correspondent banking rails by landed BDT cost and settlement speed, generate transfer drafts, and authorize payments only after human 2FA confirmation.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                className="h-11 px-5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-sm inline-flex items-center gap-2 transition-[background-color,transform] duration-150 ease-unslop active:scale-[0.98]"
                onClick={() => onNavigateTab('chat')}
              >
                <span>Open payment studio</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <button
                className="h-11 px-5 rounded-lg bg-[#ECEFF4] hover:bg-[#E2E8F0] text-[#111827] border border-[#111827]/[0.08] font-medium text-sm inline-flex items-center gap-2 transition-colors duration-150 ease-unslop"
                onClick={() => onNavigateTab('dashboard')}
              >
                <span>View dashboard</span>
              </button>

              <Link
                href="/registration"
                className="px-2 py-2 text-sm text-[#4B5565] hover:text-[#111827] underline underline-offset-4 transition-colors duration-150 ease-unslop"
              >
                Register student
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#F5F7FA] border border-[#111827]/[0.08] rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#111827]/[0.08] pb-4">
                <div>
                  <div className="text-xs text-[#525B6E]">Sample clearing quote</div>
                  <div className="text-sm font-medium text-[#111827] mt-0.5">
                    University of Toronto
                  </div>
                </div>
                <span className="font-mono text-xs text-[#0F766E] bg-white border border-[#111827]/[0.08] px-2.5 py-1 rounded-md">
                  Rank 1 · EduPay Prime
                </span>
              </div>

              <div className="flex items-center justify-between font-mono text-sm">
                <div>
                  <div className="text-xs text-[#525B6E]">Debit (BDT)</div>
                  <div className="text-xl font-medium text-[#111827] mt-0.5 tabular-figures">358,457 BDT</div>
                </div>
                <span className="text-[#525B6E] px-2">──▶</span>
                <div className="text-right">
                  <div className="text-xs text-[#525B6E]">Tuition (USD)</div>
                  <div className="text-xl font-medium text-[#0F766E] mt-0.5 tabular-figures">$3,000 USD</div>
                </div>
              </div>

              <div className="bg-white border border-[#111827]/[0.08] rounded-lg p-3 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#525B6E]">Applied FX rate</span>
                  <span className="font-mono text-[#111827] tabular-figures">119.19 BDT / USD</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525B6E]">Rail flat fee + margin</span>
                  <span className="font-mono text-[#111827] tabular-figures">350 BDT + 0.15%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525B6E]">Estimated arrival</span>
                  <span className="font-mono text-[#111827]">24 hours · 99% reliability</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#4B5565] pt-1">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[#0F766E]" strokeWidth={1.5} />
                  <span>Human 2FA required before debit</span>
                </span>
                <span className="font-mono text-[#525B6E]">DRAFT tier</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 mt-8 border-t border-[#111827]/[0.08]">
          <div>
            <div className="text-xs text-[#525B6E]">Per-transfer cap</div>
            <div className="text-lg font-medium font-mono text-[#111827] mt-1 tabular-figures">
              {boundaries.perTransferLimit.toLocaleString()} {boundaries.defaultCurrency}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#525B6E]">Daily spending limit</div>
            <div className="text-lg font-medium font-mono text-[#111827] mt-1 tabular-figures">
              {boundaries.dailyLimit.toLocaleString()} {boundaries.defaultCurrency}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#525B6E]">Permission model</div>
            <div className="text-lg font-medium text-[#111827] mt-1">Tri-tier isolation</div>
          </div>
          <div>
            <div className="text-xs text-[#525B6E]">Settlement guarantee</div>
            <div className="text-lg font-medium text-[#111827] mt-1">Saga rollback</div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-6">
          <h2 className="text-2xl font-medium text-[#111827]">
            Built for cross-border tuition remittances
          </h2>
          <p className="text-sm text-[#4B5565] mt-1">
            Three safeguards governing route scoring, permission boundaries, and failure recovery
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
            <div>
              <div className="font-mono text-xs text-[#525B6E] mb-3">01 · Permissions</div>
              <h3 className="text-base font-medium text-[#111827] mb-2">
                Tri-tier permission guardrails
              </h3>
              <p className="text-sm text-[#4B5565] leading-relaxed mb-4">
                The agent operates exclusively in READ_ONLY and DRAFT tiers. Moving funds requires explicit human authorization and a 6-digit OTP.
              </p>
            </div>
            <ul className="text-xs text-[#4B5565] space-y-2 pt-4 border-t border-[#111827]/[0.08]">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">READ_ONLY:</strong> Corridor rates and balances</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">DRAFT:</strong> Single-use confirmation token</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">EXECUTE:</strong> Human-confirmed settlement</span>
              </li>
            </ul>
          </div>

          <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
            <div>
              <div className="font-mono text-xs text-[#525B6E] mb-3">02 · Routing</div>
              <h3 className="text-base font-medium text-[#111827] mb-2">
                Multi-objective corridor scoring
              </h3>
              <p className="text-sm text-[#4B5565] leading-relaxed mb-4">
                Scores banking rails and clearing corridors by net landed BDT cost, settlement speed, and historical campus reliability.
              </p>
            </div>
            <ul className="text-xs text-[#4B5565] space-y-2 pt-4 border-t border-[#111827]/[0.08]">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">Net cost:</strong> FX spread plus flat rail fee</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">Speed:</strong> 4h express to 72h correspondent</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">Deadlines:</strong> Penalty when arrival exceeds due date</span>
              </li>
            </ul>
          </div>

          <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
            <div>
              <div className="font-mono text-xs text-[#525B6E] mb-3">03 · Custody</div>
              <h3 className="text-base font-medium text-[#111827] mb-2">
                Compiled limits and audit trail
              </h3>
              <p className="text-sm text-[#4B5565] leading-relaxed mb-4">
                Hard velocity caps block oversized or injected transfer instructions before database mutation, with Saga rollback on rail failure.
              </p>
            </div>
            <ul className="text-xs text-[#4B5565] space-y-2 pt-4 border-t border-[#111827]/[0.08]">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">Compiled caps:</strong> 400k BDT/tx, 1M BDT/day</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">Saga rollback:</strong> Restores balance on failure</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span><strong className="font-medium text-[#111827]">Audit ledger:</strong> Exportable JSON evidence</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#111827]/[0.08] rounded-2xl p-6 sm:p-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="max-w-3xl mb-6">
          <h2 className="text-2xl font-medium text-[#111827]">
            Frequently asked questions
          </h2>
          <p className="text-sm text-[#4B5565] mt-1">
            Architecture and compliance details for evaluators and students
          </p>
        </div>

        <div className="space-y-3 max-w-4xl">
          {faqItems.map((item, idx) => {
            const isOpen = expandedFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white border border-[#111827]/[0.08] rounded-xl overflow-hidden"
              >
                <button
                  className="w-full text-left p-5 flex items-center justify-between gap-4 hover:bg-[#F5F7FA] transition-colors duration-150 ease-unslop"
                  onClick={() => onToggleFaq(idx)}
                >
                  <span className="font-medium text-sm sm:text-base text-[#111827] flex items-center gap-3">
                    <span className="w-7 h-7 rounded-md bg-[#ECEFF4] text-[#4B5565] font-mono text-xs flex items-center justify-center shrink-0 tabular-figures">
                      0{idx + 1}
                    </span>
                    {item.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#525B6E] shrink-0" strokeWidth={1.5} />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#525B6E] shrink-0" strokeWidth={1.5} />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-3 text-sm text-[#111827] leading-relaxed border-t border-[#111827]/[0.06] bg-[#F5F7FA]">
                    <p className="text-[#111827]">{item.answer}</p>
                    {item.highlight && (
                      <div className="mt-3 p-3 rounded-lg bg-white border border-[#111827]/[0.08] text-[#111827] text-xs flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                        <span>{item.highlight}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
