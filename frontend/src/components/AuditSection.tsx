'use client';

import React from 'react';
import { Download } from 'lucide-react';
import { AuditLog } from '../types';

interface AuditSectionProps {
  auditFilter: 'ALL' | 'HUMAN' | 'SECURITY' | 'RATES';
  filteredAuditLogs: AuditLog[];
  onFilterChange: (filter: 'ALL' | 'HUMAN' | 'SECURITY' | 'RATES') => void;
  onExportLogs: () => void;
}

export function AuditSection({
  auditFilter,
  filteredAuditLogs,
  onFilterChange,
  onExportLogs,
}: AuditSectionProps) {
  return (
    <div className="bg-white border border-[#111827]/[0.08] p-6 rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-lg font-medium text-[#111827]">
            Immutable audit trail
          </h2>
          <p className="text-xs text-[#4B5565] mt-1">
            Append-only record of agent queries, corridor scoring, drafts, safety blocks, and human confirmations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-[#F5F7FA] p-1 rounded-lg border border-[#111827]/[0.08] text-xs">
            <button
              onClick={() => onFilterChange('ALL')}
              className={`px-3 py-1 rounded-md transition-colors duration-150 ease-unslop ${
                auditFilter === 'ALL' ? 'bg-white text-[#111827] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.05)]' : 'text-[#4B5565]'
              }`}
            >
              All
            </button>
            <button
              onClick={() => onFilterChange('HUMAN')}
              className={`px-3 py-1 rounded-md transition-colors duration-150 ease-unslop ${
                auditFilter === 'HUMAN' ? 'bg-white text-[#111827] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.05)]' : 'text-[#4B5565]'
              }`}
            >
              Confirmations
            </button>
            <button
              onClick={() => onFilterChange('SECURITY')}
              className={`px-3 py-1 rounded-md transition-colors duration-150 ease-unslop ${
                auditFilter === 'SECURITY' ? 'bg-white text-[#111827] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.05)]' : 'text-[#4B5565]'
              }`}
            >
              Blocks
            </button>
          </div>

          <button
            className="h-9 px-3 rounded-lg bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 ease-unslop"
            onClick={onExportLogs}
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>Export</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-[#111827]/[0.08] bg-[#F5F7FA] text-[#4B5565]">
              <th className="py-3 px-3 font-medium">Timestamp</th>
              <th className="py-3 px-3 font-medium">Permission tier</th>
              <th className="py-3 px-3 font-medium">Event type</th>
              <th className="py-3 px-3 font-medium">Action summary</th>
              <th className="py-3 px-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111827]/[0.06]">
            {filteredAuditLogs.map((log) => (
              <tr key={log.id} className="hover:bg-[#F5F7FA] transition-colors duration-150 ease-unslop">
                <td className="py-3 px-3 text-[#525B6E] font-mono tabular-figures">
                  {new Date(log.created_at).toLocaleTimeString()}
                </td>
                <td className="py-3 px-3">
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-[#ECEFF4] text-[#4B5565]">
                    {log.permission_tier}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono text-[#111827]">{log.event_type}</td>
                <td className="py-3 px-3 text-[#4B5565]">
                  <div className="font-medium text-[#111827]">{log.action_summary}</div>
                  {log.details && (
                    <div className="text-xs text-[#525B6E] font-mono truncate max-w-md mt-0.5">
                      {log.details}
                    </div>
                  )}
                </td>
                <td className="py-3 px-3">
                  <span
                    className={`text-xs font-mono px-2 py-0.5 rounded-md ${
                      log.status === 'SUCCESS'
                        ? 'bg-[#F0FDF4] text-[#15803D]'
                        : log.status === 'BLOCKED'
                        ? 'bg-[#FEF2F2] text-[#B91C1C]'
                        : 'bg-[#FEF3C7] text-[#92400E]'
                    }`}
                  >
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
