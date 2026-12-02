'use client';

import React from 'react';
import { FileText, RotateCcw } from 'lucide-react';
import { Account, TransferRecord } from '../types';

interface DashboardSectionProps {
  account: Account | null;
  transfers: TransferRecord[];
  settledTransfersCount: number;
  rollingBackId: string | null;
  boundaries: {
    annualQuota: number;
  };
  onOpenDeposit: () => void;
  onViewReceipt: (transferId: string) => void;
  onRollbackTransfer: (transferId: string, amountBdt: number) => void;
}

export function DashboardSection({
  account,
  transfers,
  settledTransfersCount,
  rollingBackId,
  boundaries,
  onOpenDeposit,
  onViewReceipt,
  onRollbackTransfer,
}: DashboardSectionProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center gap-2 mb-2">
              <span className="text-xs text-[#6B7487]">
                Available balance
              </span>
              <button
                type="button"
                onClick={onOpenDeposit}
                className="px-2.5 py-1 bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs rounded-md transition-colors duration-150 ease-unslop"
              >
                Top up
              </button>
            </div>
            <div className="text-2xl sm:text-3xl font-medium text-[#0F766E] font-mono tabular-figures">
              {account ? `${account.balance.toLocaleString()} BDT` : '0 BDT'}
            </div>
          </div>
          <span className="text-xs text-[#6B7487] mt-2 font-mono tabular-figures">
            ≈ ${account ? (account.approximateUsdEquivalent ?? +(account.balance / 119.5)).toLocaleString() : '0'} USD
          </span>
        </div>

        <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <span className="text-xs text-[#6B7487] block mb-2">
              Remaining daily quota
            </span>
            <div className="text-2xl sm:text-3xl font-medium text-[#111827] font-mono tabular-figures">
              {account ? `${account.remainingDailyLimit.toLocaleString()} BDT` : '0 BDT'}
            </div>
          </div>
          <span className="text-xs text-[#6B7487] mt-2 font-mono tabular-figures">
            Spent {account ? account.dailySpent.toLocaleString() : '0'} / {account ? account.dailyLimit.toLocaleString() : '0'} BDT
          </span>
        </div>

        <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <span className="text-xs text-[#6B7487] block mb-2">
              Annual student quota
            </span>
            <div className="text-2xl sm:text-3xl font-medium text-[#111827] font-mono tabular-figures">
              {account
                ? `${Math.max(0, (account.annualLimit || boundaries.annualQuota || 1500000) - (account.annualSpent || 0)).toLocaleString()} BDT`
                : '1,500,000 BDT'}
            </div>
          </div>
          <span className="text-xs text-[#6B7487] mt-2 font-mono tabular-figures">
            Used {account ? (account.annualSpent || 0).toLocaleString() : '0'} / {(account?.annualLimit || boundaries.annualQuota || 1500000).toLocaleString()} BDT
          </span>
        </div>

        <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)] flex flex-col justify-between">
          <div>
            <span className="text-xs text-[#6B7487] block mb-2">
              Settled transfers
            </span>
            <div className="text-2xl sm:text-3xl font-medium text-[#111827] font-mono tabular-figures">
              {settledTransfersCount}
            </div>
          </div>
          <span className="text-xs text-[#6B7487] mt-2 tabular-figures">
            {transfers.length} total drafts and operations
          </span>
        </div>
      </div>

      <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <h2 className="text-base font-medium text-[#111827] mb-1">
          Corridor scoring explainability
        </h2>
        <p className="text-sm text-[#4B5565] leading-relaxed mb-4">
          Each remittance corridor is scored across landed BDT cost, settlement speed, and historical clearing reliability before a draft is prepared.
        </p>

        <div className="bg-[#F5F7FA] border border-[#111827]/[0.06] rounded-xl p-5 space-y-4">
          <div className="font-mono text-xs sm:text-sm text-[#111827]">
            CompositeScore = (0.45 × Cost) + (0.30 × Speed) + (0.25 × Reliability) − DeadlinePenalty
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-white border border-[#111827]/[0.08]">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium text-[#111827]">Net cost weight</span>
                <span className="font-mono text-[#0F766E] font-medium tabular-figures">45%</span>
              </div>
              <div className="w-full bg-[#ECEFF4] rounded-full h-1.5">
                <div className="bg-[#0F766E] h-1.5 rounded-full" style={{ width: '45%' }} />
              </div>
              <p className="text-xs text-[#6B7487] mt-2">
                Transfer flat fee, variable margin, and FX spread
              </p>
            </div>

            <div className="p-4 rounded-lg bg-white border border-[#111827]/[0.08]">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium text-[#111827]">Speed weight</span>
                <span className="font-mono text-[#111827] font-medium tabular-figures">30%</span>
              </div>
              <div className="w-full bg-[#ECEFF4] rounded-full h-1.5">
                <div className="bg-[#111827] h-1.5 rounded-full" style={{ width: '30%' }} />
              </div>
              <p className="text-xs text-[#6B7487] mt-2">
                4-hour express clearing vs 72-hour correspondent wire
              </p>
            </div>

            <div className="p-4 rounded-lg bg-white border border-[#111827]/[0.08]">
              <div className="flex justify-between text-xs mb-2">
                <span className="font-medium text-[#111827]">Reliability weight</span>
                <span className="font-mono text-[#4B5565] font-medium tabular-figures">25%</span>
              </div>
              <div className="w-full bg-[#ECEFF4] rounded-full h-1.5">
                <div className="bg-[#6B7487] h-1.5 rounded-full" style={{ width: '25%' }} />
              </div>
              <p className="text-xs text-[#6B7487] mt-2">
                Historical campus clearing completion rate
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-medium text-base text-[#111827]">
            Tuition transfer history
          </h3>
          <span className="text-xs text-[#6B7487]">Live ledger records</span>
        </div>

        {transfers.length === 0 ? (
          <div className="text-center py-10 text-[#6B7487] text-sm">
            No transfer records yet. Compare corridors in the Payment Studio to create a draft
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#111827]/[0.08] bg-[#F5F7FA] text-[#4B5565]">
                  <th className="py-3 px-3 font-medium">Transfer ID</th>
                  <th className="py-3 px-3 font-medium">Date</th>
                  <th className="py-3 px-3 font-medium">Recipient university</th>
                  <th className="py-3 px-3 font-medium">Corridor</th>
                  <th className="py-3 px-3 font-medium text-right">USD amount</th>
                  <th className="py-3 px-3 font-medium text-right">Total BDT</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#111827]/[0.06]">
                {transfers.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#F5F7FA] transition-colors duration-150 ease-unslop">
                    <td className="py-3 px-3 font-mono font-medium text-[#111827]">{tx.id}</td>
                    <td className="py-3 px-3 text-[#4B5565] font-mono tabular-figures">
                      {new Date(tx.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-3 font-medium text-[#111827]">{tx.recipient_university}</td>
                    <td className="py-3 px-3 text-[#4B5565]">{tx.provider_name.split('(')[0]}</td>
                    <td className="py-3 px-3 font-mono text-[#111827] text-right tabular-figures">
                      ${tx.target_amount_usd.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 font-mono font-medium text-[#111827] text-right tabular-figures">
                      {tx.source_amount_bdt.toLocaleString()} BDT
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-xs font-mono px-2 py-0.5 rounded-md ${
                          tx.status === 'CONFIRMED' || tx.status === 'EXECUTED'
                            ? 'bg-[#F0FDF4] text-[#16A34A]'
                            : tx.status === 'PENDING_CONFIRMATION'
                            ? 'bg-[#FEF3C7] text-[#92400E]'
                            : tx.status === 'ROLLED_BACK'
                            ? 'bg-[#ECEFF4] text-[#4B5565]'
                            : 'bg-[#FEF2F2] text-[#DC2626]'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        {(tx.status === 'CONFIRMED' || tx.status === 'EXECUTED') && (
                          <button
                            type="button"
                            onClick={() => onViewReceipt(tx.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#111827] bg-[#ECEFF4] hover:bg-[#E2E8F0] rounded-md transition-colors duration-150 ease-unslop"
                            title="View PDF settlement receipt"
                          >
                            <FileText className="w-4 h-4 text-[#6B7487]" strokeWidth={1.5} />
                            <span>Receipt</span>
                          </button>
                        )}
                        {tx.status === 'CONFIRMED' || tx.status === 'EXECUTED' || tx.status === 'FAILED' ? (
                          <button
                            onClick={() => onRollbackTransfer(tx.id, tx.source_amount_bdt)}
                            disabled={rollingBackId === tx.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-md transition-colors duration-150 ease-unslop disabled:opacity-50"
                            title="Execute Saga rollback"
                          >
                            <RotateCcw className={`w-4 h-4 ${rollingBackId === tx.id ? 'animate-spin' : ''}`} strokeWidth={1.5} />
                            <span>{rollingBackId === tx.id ? 'Rolling back...' : 'Rollback'}</span>
                          </button>
                        ) : tx.status === 'PENDING_CONFIRMATION' ? (
                          <button
                            onClick={() => onRollbackTransfer(tx.id, tx.source_amount_bdt)}
                            disabled={rollingBackId === tx.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#92400E] bg-[#FEF3C7] hover:bg-[#FDE68A] rounded-md transition-colors duration-150 ease-unslop disabled:opacity-50"
                            title="Cancel transfer draft"
                          >
                            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
                            <span>Cancel</span>
                          </button>
                        ) : (
                          <span className="text-xs text-[#6B7487] font-mono">Closed</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
