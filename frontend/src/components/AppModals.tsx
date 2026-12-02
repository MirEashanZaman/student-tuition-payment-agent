'use client';

import React from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  Printer,
  X,
} from 'lucide-react';
import { Account, AuthSession } from '../types';
import { downloadTuitionReceiptPdf, ReceiptData } from '../lib/pdf-generator';

export interface LoginInputState {
  studentIdOrEmail: string;
  password: string;
  permissionTier: 'READ_ONLY' | 'DRAFT' | 'EXECUTE';
}

interface AppModalsProps {
  account: Account | null;
  authSession: AuthSession | null;
  showLoginModal: boolean;
  setShowLoginModal: (show: boolean) => void;
  loginInput: LoginInputState;
  setLoginInput: React.Dispatch<React.SetStateAction<LoginInputState>>;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  loginLoading: boolean;
  loginError: string | null;
  onLoginSubmit: (e?: React.FormEvent) => void;
  onDemoFill: () => void;
  showTokenInspector: boolean;
  setShowTokenInspector: (show: boolean) => void;
  showReceiptModal: boolean;
  setShowReceiptModal: (show: boolean) => void;
  selectedReceiptData: ReceiptData | null;
  copiedHash: boolean;
  setCopiedHash: (copied: boolean) => void;
  showDepositModal: boolean;
  setShowDepositModal: (show: boolean) => void;
  depositAmount: number;
  setDepositAmount: (amt: number) => void;
  depositCardNumber: string;
  setDepositCardNumber: (val: string) => void;
  depositCardHolder: string;
  setDepositCardHolder: (val: string) => void;
  depositExpiry: string;
  setDepositExpiry: (val: string) => void;
  depositCvv: string;
  setDepositCvv: (val: string) => void;
  depositLoading: boolean;
  onExecuteCardDeposit: (e?: React.FormEvent) => void;
  showInvoiceModal: boolean;
  setShowInvoiceModal: (show: boolean) => void;
  invoiceText: string;
  setInvoiceText: (val: string) => void;
  setInvoiceFileName: (val: string) => void;
  invoiceExtracting: boolean;
  invoiceResult: any;
  onExtractInvoice: () => void;
  onApplyExtractedInvoice: () => void;
}

export default function AppModals({
  account,
  authSession,
  showLoginModal,
  setShowLoginModal,
  loginInput,
  setLoginInput,
  showPassword,
  setShowPassword,
  loginLoading,
  loginError,
  onLoginSubmit,
  onDemoFill,
  showTokenInspector,
  setShowTokenInspector,
  showReceiptModal,
  setShowReceiptModal,
  selectedReceiptData,
  copiedHash,
  setCopiedHash,
  showDepositModal,
  setShowDepositModal,
  depositAmount,
  setDepositAmount,
  depositCardNumber,
  setDepositCardNumber,
  depositCardHolder,
  setDepositCardHolder,
  depositExpiry,
  setDepositExpiry,
  depositCvv,
  setDepositCvv,
  depositLoading,
  onExecuteCardDeposit,
  showInvoiceModal,
  setShowInvoiceModal,
  invoiceText,
  setInvoiceText,
  setInvoiceFileName,
  invoiceExtracting,
  invoiceResult,
  onExtractInvoice,
  onApplyExtractedInvoice,
}: AppModalsProps) {
  return (
    <>
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 backdrop-blur-sm p-4">
          <div className="bg-white border border-[#111827]/[0.10] rounded-2xl max-w-md w-full shadow-[0_8px_24px_rgba(0,0,0,0.08)] overflow-hidden">
            <div className="bg-white px-6 py-5 border-b border-[#111827]/[0.08] flex justify-between items-start">
              <div>
                <h3 className="font-medium text-base text-[#111827]">Student sign in</h3>
                <p className="text-xs text-[#525B6E] mt-1">Authenticate for cross-border tuition transfers</p>
              </div>
              <button
                type="button"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#525B6E] hover:text-[#111827] hover:bg-[#ECEFF4] transition-colors duration-150 ease-unslop"
                onClick={() => setShowLoginModal(false)}
                aria-label="Close sign in dialog"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={onLoginSubmit} className="p-6 space-y-4">
              <div className="bg-[#F5F7FA] border border-[#111827]/[0.08] rounded-xl p-4 text-xs flex justify-between items-center">
                <div>
                  <div className="font-medium text-[#111827]">Demo student account</div>
                  <div className="text-xs text-[#4B5565] font-mono mt-1 tabular-figures">
                    STU-2026-BDT01 / student123
                  </div>
                </div>
                <button
                  type="button"
                  className="h-8 px-3 rounded-lg bg-white border border-[#111827]/[0.12] hover:bg-[#ECEFF4] text-[#0F766E] text-xs font-medium transition-colors duration-150 ease-unslop"
                  onClick={onDemoFill}
                >
                  Auto-fill
                </button>
              </div>

              {loginError && (
                <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#B91C1C] text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="modal-student-id" className="text-xs font-medium text-[#4B5565]">Student ID or email</label>
                <input
                  id="modal-student-id"
                  type="text"
                  className="w-full h-10 bg-white border border-[#111827]/[0.12] rounded-lg px-3 text-sm text-[#111827] placeholder-[#525B6E] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 font-mono transition-colors duration-150 ease-unslop"
                  value={loginInput.studentIdOrEmail}
                  onChange={(e) =>
                    setLoginInput((prev) => ({ ...prev, studentIdOrEmail: e.target.value }))
                  }
                  placeholder="STU-2026-BDT01"
                  required
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="modal-password" className="text-xs font-medium text-[#4B5565]">Password</label>
                <div className="relative">
                  <input
                    id="modal-password"
                    type={showPassword ? 'text' : 'password'}
                    className="w-full h-10 bg-white border border-[#111827]/[0.12] rounded-lg px-3 pr-10 text-sm text-[#111827] placeholder-[#525B6E] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-colors duration-150 ease-unslop"
                    value={loginInput.password}
                    onChange={(e) =>
                      setLoginInput((prev) => ({ ...prev, password: e.target.value }))
                    }
                    placeholder="Password"
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-md text-[#525B6E] hover:text-[#111827] transition-colors duration-150 ease-unslop"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="modal-tier" className="text-xs font-medium text-[#4B5565]">Authorization tier</label>
                <select
                  id="modal-tier"
                  value={loginInput.permissionTier}
                  onChange={(e) =>
                    setLoginInput((prev) => ({
                      ...prev,
                      permissionTier: e.target.value as 'READ_ONLY' | 'DRAFT' | 'EXECUTE',
                    }))
                  }
                  className="w-full h-10 bg-white border border-[#111827]/[0.12] rounded-lg px-3 text-sm text-[#111827] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 transition-colors duration-150 ease-unslop"
                >
                  <option value="EXECUTE">EXECUTE — Full transfer execution</option>
                  <option value="DRAFT">DRAFT — Route comparison and drafts</option>
                  <option value="READ_ONLY">READ_ONLY — Inquiries and balances only</option>
                </select>
              </div>

              <div className="text-center text-xs text-[#4B5565] pt-1">
                Need a new account?{' '}
                <Link
                  href="/registration"
                  className="font-medium text-[#0F766E] hover:text-[#115E59] underline underline-offset-4 transition-colors duration-150 ease-unslop"
                >
                  Register student profile
                </Link>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="flex-1 h-10 px-4 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-sm transition-[background-color,transform] duration-150 ease-unslop active:scale-[0.98] disabled:opacity-50"
                >
                  {loginLoading ? 'Authenticating...' : 'Sign in'}
                </button>
                <button
                  type="button"
                  className="h-10 px-4 rounded-lg bg-[#ECEFF4] hover:bg-[#E2E8F0] text-[#111827] border border-[#111827]/[0.08] text-sm font-medium transition-colors duration-150 ease-unslop"
                  onClick={() => setShowLoginModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTokenInspector && authSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 backdrop-blur-sm p-4">
          <div className="bg-white border border-[#111827]/[0.10] rounded-2xl max-w-lg w-full shadow-[0_8px_24px_rgba(0,0,0,0.08)] overflow-hidden">
            <div className="px-6 py-5 border-b border-[#111827]/[0.08] flex justify-between items-start">
              <div>
                <h3 className="font-medium text-base text-[#111827]">JWT session inspector</h3>
                <p className="text-xs text-[#525B6E] mt-1">Signed bearer token details</p>
              </div>
              <button
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#525B6E] hover:text-[#111827] hover:bg-[#ECEFF4] transition-colors duration-150 ease-unslop"
                onClick={() => setShowTokenInspector(false)}
                aria-label="Close token inspector"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-[#F5F7FA] border border-[#111827]/[0.08]">
                <div>
                  <span className="text-[#525B6E]">Student name</span>
                  <div className="font-medium text-[#111827] mt-1">{authSession.user.studentName}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Student ID</span>
                  <div className="font-mono font-medium text-[#111827] mt-1">{authSession.user.studentId}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Account role</span>
                  <div className="font-medium text-[#111827] mt-1">{authSession.user.role}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Permission tier</span>
                  <div className="font-mono font-medium text-[#0F766E] mt-1">
                    {authSession.user.permissionTier || 'EXECUTE'}
                  </div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Session expiry</span>
                  <div className="text-[#111827] font-mono mt-1 tabular-figures">
                    {authSession.expiresIn ? `${authSession.expiresIn}s` : '86400s'}
                  </div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Corridor scope</span>
                  <div className="text-[#111827] font-mono mt-1">BDT / USD / CNY</div>
                </div>
              </div>

              <div>
                <div className="font-medium text-[#4B5565] block mb-1.5">
                  Bearer authorization token
                </div>
                <div className="p-3 bg-[#111827] text-[#E5E7EB] font-mono text-xs rounded-lg break-all select-all max-h-32 overflow-y-auto">
                  {authSession.accessToken}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  className="h-9 px-4 rounded-lg bg-[#111827] hover:bg-[#1F2937] text-white font-medium text-xs transition-colors duration-150 ease-unslop"
                  onClick={() => setShowTokenInspector(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReceiptModal && selectedReceiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-[#111827]/[0.10] shadow-[0_8px_24px_rgba(0,0,0,0.08)] overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-5 border-b border-[#111827]/[0.08] flex items-start justify-between">
              <div>
                <h3 className="font-medium text-base text-[#111827]">Tuition payment certificate</h3>
                <p className="text-xs text-[#525B6E] mt-1">Cryptographically sealed settlement receipt</p>
              </div>
              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-[#ECEFF4] text-[#525B6E] hover:text-[#111827] flex items-center justify-center transition-colors duration-150 ease-unslop"
                aria-label="Close receipt dialog"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3 bg-[#F0FDF4] border border-[#16A34A]/20 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#15803D] font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span>Settled and verified (EXECUTE tier)</span>
                </div>
                <span className="font-mono text-xs text-[#111827] bg-white px-2 py-0.5 rounded-md border border-[#111827]/[0.08]">
                  {selectedReceiptData.certificateId}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 p-4 bg-[#F5F7FA] border border-[#111827]/[0.08] rounded-xl">
                <div>
                  <span className="text-[#525B6E]">Student name</span>
                  <div className="font-medium text-[#111827] mt-1">{selectedReceiptData.studentName}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Student ID</span>
                  <div className="font-mono font-medium text-[#111827] mt-1">{selectedReceiptData.studentId}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Beneficiary university</span>
                  <div className="font-medium text-[#111827] mt-1">{selectedReceiptData.recipientUniversity}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Registration number</span>
                  <div className="font-mono text-[#4B5565] mt-1">{selectedReceiptData.studentRegNumber}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Settled tuition</span>
                  <div className="font-mono font-medium text-[#0F766E] text-sm mt-1 tabular-figures">
                    ${Number(selectedReceiptData.targetAmountUsd || 0).toLocaleString()} USD
                  </div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Account debit</span>
                  <div className="font-mono font-medium text-[#111827] text-sm mt-1 tabular-figures">
                    {Number(selectedReceiptData.sourceAmountBdt || 0).toLocaleString()} BDT
                  </div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Remittance rail</span>
                  <div className="text-[#111827] mt-1">{selectedReceiptData.providerName}</div>
                </div>
                <div>
                  <span className="text-[#525B6E]">Applied FX rate</span>
                  <div className="font-mono text-[#111827] mt-1 tabular-figures">
                    {selectedReceiptData.fxRateApplied} BDT/USD
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#111827] text-[#E5E7EB] rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9CA3AF]">SHA-256 transaction fingerprint</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(selectedReceiptData.txHash);
                      setCopiedHash(true);
                      setTimeout(() => setCopiedHash(false), 2000);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#E5E7EB] hover:text-white transition-colors duration-150 ease-unslop"
                  >
                    <Copy className="w-4 h-4" strokeWidth={1.5} />
                    <span>{copiedHash ? 'Copied' : 'Copy hash'}</span>
                  </button>
                </div>
                <div className="font-mono text-xs text-[#4CC38A] break-all bg-black/30 p-2.5 rounded-lg select-all">
                  {selectedReceiptData.txHash}
                </div>
                <p className="text-xs text-[#9CA3AF]">
                  Recorded in PostgreSQL hash-chained audit ledger
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg border border-[#111827]/[0.12] bg-white hover:bg-[#F5F7FA] text-[#111827] font-medium text-xs transition-colors duration-150 ease-unslop"
                >
                  <Printer className="w-4 h-4 text-[#525B6E]" strokeWidth={1.5} />
                  <span>Print receipt</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTuitionReceiptPdf(selectedReceiptData)}
                  className="w-full sm:w-auto h-10 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs transition-colors duration-150 ease-unslop"
                >
                  <Download className="w-4 h-4" strokeWidth={1.5} />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDepositModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] max-w-lg w-full overflow-hidden border border-[#111827]/[0.10] flex flex-col max-h-[90vh]">
            <div className="px-6 py-5 border-b border-[#111827]/[0.08] flex items-start justify-between">
              <div>
                <h3 className="font-medium text-base text-[#111827]">Sandbox card deposit</h3>
                <p className="text-xs text-[#525B6E] mt-1">Add sandbox BDT liquidity to your student account</p>
              </div>
              <button
                type="button"
                onClick={() => setShowDepositModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-[#ECEFF4] text-[#525B6E] hover:text-[#111827] flex items-center justify-center transition-colors duration-150 ease-unslop"
                aria-label="Close deposit dialog"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <form onSubmit={onExecuteCardDeposit} className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="relative rounded-xl bg-gradient-to-b from-[#232325] to-[#141415] p-5 text-[#EDEDED] border border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <span className="text-xs text-[#A1A1A6] block">
                      FinTechathon 2026 Sandbox Bank
                    </span>
                    <span className="text-xs text-[#A1A1A6] font-mono">Student virtual debit</span>
                  </div>
                  <div className="w-9 h-7 rounded-md bg-[#D4AF37]/90 border border-[#F3E5AB]/50 flex items-center justify-center">
                    <div className="w-6 h-4 border border-[#785A0A]/40 rounded-sm flex flex-col justify-between p-0.5">
                      <div className="h-0.5 bg-[#785A0A]/40" />
                      <div className="h-0.5 bg-[#785A0A]/40" />
                    </div>
                  </div>
                </div>

                <div className="font-mono text-base tracking-widest text-[#EDEDED] font-medium mb-4 tabular-figures">
                  {depositCardNumber || '4242 •••• •••• 4242'}
                </div>

                <div className="flex justify-between items-end text-xs">
                  <div>
                    <div className="text-xs text-[#A1A1A6]">Cardholder</div>
                    <div className="font-medium text-[#EDEDED] mt-0.5">{depositCardHolder || account?.studentName || 'Mir Eashan Zaman'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[#A1A1A6]">Expires</div>
                    <div className="font-mono font-medium text-[#EDEDED] mt-0.5 tabular-figures">{depositExpiry || '12/28'}</div>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="deposit-amount" className="block text-[#4B5565] font-medium mb-2">
                  Deposit amount (BDT)
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {[50000, 100000, 250000, 500000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setDepositAmount(amt)}
                      className={`h-9 px-2 rounded-lg text-xs font-mono font-medium transition-colors duration-150 ease-unslop border tabular-figures ${
                        depositAmount === amt
                          ? 'bg-[#111827] text-white border-[#111827]'
                          : 'bg-white text-[#4B5565] border-[#111827]/[0.12] hover:border-[#0F766E]'
                      }`}
                    >
                      +{amt.toLocaleString()}
                    </button>
                  ))}
                </div>
                <div className="relative flex items-center">
                  <input
                    id="deposit-amount"
                    type="number"
                    min="100"
                    max="10000000"
                    step="any"
                    value={depositAmount || ''}
                    onChange={(e) => setDepositAmount(e.target.value === '' ? 0 : Number(e.target.value))}
                    className="w-full h-10 bg-white border border-[#111827]/[0.12] rounded-lg pl-3 pr-14 text-sm font-mono font-medium text-[#111827] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15 tabular-figures"
                    placeholder="Enter custom BDT amount"
                    required
                  />
                  <span className="absolute right-3 inset-y-0 flex items-center pointer-events-none font-mono text-[#525B6E] text-xs select-none">
                    BDT
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[#4B5565] font-medium text-xs">Sandbox card details</span>
                <button
                  type="button"
                  onClick={() => {
                    setDepositCardNumber('4242 4242 4242 4242');
                    setDepositCardHolder(account?.studentName || 'Mir Eashan Zaman');
                    setDepositExpiry('12/28');
                    setDepositCvv('888');
                  }}
                  className="text-xs text-[#0F766E] hover:underline font-medium"
                >
                  Fill test card
                </button>
              </div>

              <div>
                <label htmlFor="deposit-card-number" className="block text-[#4B5565] mb-1">Card number</label>
                <input
                  id="deposit-card-number"
                  type="text"
                  maxLength={19}
                  value={depositCardNumber}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
                    const matches = v.match(/\d{4,16}/g);
                    const match = (matches && matches[0]) || '';
                    const parts = [];
                    for (let i = 0, len = match.length; i < len; i += 4) {
                      parts.push(match.substring(i, i + 4));
                    }
                    if (parts.length) {
                      setDepositCardNumber(parts.join(' '));
                    } else {
                      setDepositCardNumber(v);
                    }
                  }}
                  placeholder="4242 4242 4242 4242"
                  className="w-full h-9 bg-white border border-[#111827]/[0.12] rounded-lg px-3 text-xs font-mono text-[#111827] focus:outline-none focus:border-[#0F766E]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="deposit-card-holder" className="block text-[#4B5565] mb-1">Cardholder name</label>
                  <input
                    id="deposit-card-holder"
                    type="text"
                    value={depositCardHolder}
                    onChange={(e) => setDepositCardHolder(e.target.value)}
                    placeholder="Student name"
                    className="w-full h-9 bg-white border border-[#111827]/[0.12] rounded-lg px-3 text-xs text-[#111827] focus:outline-none focus:border-[#0F766E]"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="deposit-expiry" className="block text-[#4B5565] mb-1">Expires</label>
                    <input
                      id="deposit-expiry"
                      type="text"
                      maxLength={5}
                      value={depositExpiry}
                      onChange={(e) => setDepositExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full h-9 bg-white border border-[#111827]/[0.12] rounded-lg px-2 text-xs font-mono text-center text-[#111827] focus:outline-none focus:border-[#0F766E]"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="deposit-cvv" className="block text-[#4B5565] mb-1">CVV</label>
                    <input
                      id="deposit-cvv"
                      type="password"
                      maxLength={4}
                      value={depositCvv}
                      onChange={(e) => setDepositCvv(e.target.value)}
                      placeholder="888"
                      className="w-full h-9 bg-white border border-[#111827]/[0.12] rounded-lg px-2 text-xs font-mono text-center text-[#111827] focus:outline-none focus:border-[#0F766E]"
                      required
                    />
                  </div>
                </div>
              </div>

              {authSession?.user?.permissionTier && authSession.user.permissionTier !== 'EXECUTE' && (
                <div className="p-3 rounded-lg bg-[#FEF3C7]/60 border border-[#B45309]/20 text-[#92400E] text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>Deposits require EXECUTE permission tier</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginInput((prev) => ({
                        ...prev,
                        studentIdOrEmail: authSession.user.studentId || 'STU-2026-BDT01',
                        password: 'student123',
                        permissionTier: 'EXECUTE',
                      }));
                      setShowDepositModal(false);
                      setShowLoginModal(true);
                    }}
                    className="px-2.5 py-1 bg-[#111827] hover:bg-[#1F2937] text-white font-medium rounded-md text-xs whitespace-nowrap transition-colors duration-150 ease-unslop"
                  >
                    Step up
                  </button>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#111827]/[0.08]">
                <button
                  type="button"
                  onClick={() => setShowDepositModal(false)}
                  className="h-10 px-4 rounded-lg border border-[#111827]/[0.12] bg-white hover:bg-[#F5F7FA] text-[#111827] font-medium text-xs transition-colors duration-150 ease-unslop"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={depositLoading || !depositAmount}
                  className="h-10 inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs transition-colors duration-150 ease-unslop disabled:opacity-50 tabular-figures"
                >
                  <span>{depositLoading ? 'Authorizing...' : `Deposit ${depositAmount ? depositAmount.toLocaleString() : 0} BDT`}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#111827]/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)] border border-[#111827]/[0.10] flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-[#111827]/[0.08]">
              <div>
                <h3 className="font-medium text-[#111827] text-base">Tuition invoice extractor</h3>
                <p className="text-xs text-[#525B6E] mt-1">Extract beneficiary, amount, and deadline from a fee notice</p>
              </div>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="w-8 h-8 rounded-lg text-[#525B6E] hover:text-[#111827] hover:bg-[#ECEFF4] flex items-center justify-center transition-colors duration-150 ease-unslop"
                aria-label="Close invoice dialog"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <div className="block text-[#4B5565] font-medium mb-2">Sample notices</div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setInvoiceFileName('tsinghua_tuition_notice.txt');
                      setInvoiceText(
                        'Tsinghua University International Student Office\nFall 2026 Tuition Demand Notice\nBeneficiary: Tsinghua University (SWIFT: CIBNCNBJ)\nPayable Amount: 40000 CNY (~$5800 USD)\nTuition Deadline: 2026-10-31\nCategory: Postgraduate Engineering Program'
                      );
                    }}
                    className="h-8 px-3 rounded-lg bg-[#ECEFF4] hover:bg-[#E2E8F0] text-[#111827] font-medium transition-colors duration-150 ease-unslop"
                  >
                    Tsinghua University (CNY)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInvoiceFileName('toronto_tuition_invoice.txt');
                      setInvoiceText(
                        'University of Toronto Student Accounts Office\nInvoice #UT-884920\nBeneficiary: University of Toronto (SWIFT: ROYCCAT2)\nTuition Payable: $3000 USD\nDue Date: 2026-11-15\nProgram: Bachelor of Computer Science'
                      );
                    }}
                    className="h-8 px-3 rounded-lg bg-[#ECEFF4] hover:bg-[#E2E8F0] text-[#111827] font-medium transition-colors duration-150 ease-unslop"
                  >
                    University of Toronto (USD)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInvoiceFileName('oxford_fee_statement.txt');
                      setInvoiceText(
                        'University of Oxford Bursar Office\nTuition Fee Schedule Academic Year 2026\nBeneficiary: University of Oxford\nAmount Due: $4500 USD\nPayment Deadline: 2026-12-01'
                      );
                    }}
                    className="h-8 px-3 rounded-lg bg-[#ECEFF4] hover:bg-[#E2E8F0] text-[#111827] font-medium transition-colors duration-150 ease-unslop"
                  >
                    University of Oxford (USD)
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="invoice-text" className="block text-[#4B5565] font-medium mb-1">Tuition notice text</label>
                <textarea
                  id="invoice-text"
                  rows={5}
                  value={invoiceText}
                  onChange={(e) => setInvoiceText(e.target.value)}
                  placeholder="Paste tuition invoice text or university remittance instructions"
                  className="w-full p-3 border border-[#111827]/[0.12] rounded-lg font-mono text-xs text-[#111827] bg-white placeholder-[#525B6E] focus:outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/15"
                />
              </div>

              {invoiceResult && (
                <div className="p-4 rounded-xl bg-[#F5F7FA] border border-[#111827]/[0.08] space-y-2">
                  <div className="font-medium text-[#15803D] text-xs flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                    <span>Invoice details extracted</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-[#4B5565]">
                    <div>
                      University: <span className="font-medium text-[#111827]">{invoiceResult.recipientUniversity || 'Detected university'}</span>
                    </div>
                    <div className="font-mono tabular-figures">
                      Amount: <span className="font-medium text-[#111827]">${invoiceResult.amountUsd?.toLocaleString() || 0} USD</span>
                    </div>
                    {invoiceResult.deadline && (
                      <div className="font-mono tabular-figures">
                        Deadline: <span className="font-medium text-[#111827]">{invoiceResult.deadline}</span>
                      </div>
                    )}
                    <div>
                      Status: <span className="font-medium text-[#111827]">Verified</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#111827]/[0.08]">
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="h-9 px-4 rounded-lg border border-[#111827]/[0.12] bg-white hover:bg-[#F5F7FA] text-[#111827] font-medium text-xs transition-colors duration-150 ease-unslop"
              >
                Close
              </button>
              <button
                type="button"
                onClick={onExtractInvoice}
                disabled={invoiceExtracting || !invoiceText.trim()}
                className="h-9 px-4 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white font-medium text-xs transition-colors duration-150 ease-unslop disabled:opacity-50"
              >
                {invoiceExtracting ? 'Analyzing...' : 'Extract details'}
              </button>
              {invoiceResult && (
                <button
                  type="button"
                  onClick={onApplyExtractedInvoice}
                  className="h-9 px-4 rounded-lg bg-[#111827] hover:bg-[#1F2937] text-white font-medium text-xs transition-colors duration-150 ease-unslop"
                >
                  Apply to prompt
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
