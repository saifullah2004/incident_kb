'use client';

import { useState } from 'react';
import { 
  History, 
  Search, 
  Calendar, 
  User as UserIcon, 
  Activity, 
  Database,
  RefreshCw,
  ChevronDown
} from 'lucide-react';

interface Log {
  id: number;
  user_id: number;
  action: string;
  report_id: number | null;
  timestamp: string;
  user: {
    name: string;
    email: string;
  };
  report: {
    title: string;
  } | null;
}

interface UserDropdownItem {
  id: number;
  name: string;
  email: string;
}

interface ActivityLogClientProps {
  logs: Log[];
  users: UserDropdownItem[];
}

export default function ActivityLogClient({ logs, users }: ActivityLogClientProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [selectedAction, setSelectedAction] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  const actionsList = [
    { label: 'Created Report', value: 'created_report' },
    { label: 'Updated Report', value: 'updated_report' },
    { label: 'Soft Deleted Report', value: 'soft_deleted_report' },
    { label: 'Admin Deleted Report', value: 'admin_deleted_report' },
    { label: 'Restored Report', value: 'restored_report' },
    { label: 'Created User Account', value: 'created_user' },
    { label: 'Activated User Account', value: 'activated_user' },
    { label: 'Deactivated User Account', value: 'deactivated_user' },
  ];

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedUser('all');
    setSelectedAction('all');
    setStartDate('');
    setEndDate('');
  };

  // Filter logic
  const filteredLogs = logs.filter((log) => {
    // User filter
    const matchesUser = selectedUser === 'all' || log.user_id.toString() === selectedUser;

    // Action filter
    const matchesAction = selectedAction === 'all' || log.action === selectedAction;

    // Date range filter
    let matchesDates = true;
    const logDate = new Date(log.timestamp);
    
    if (startDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      if (logDate < start) matchesDates = false;
    }
    
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (logDate > end) matchesDates = false;
    }

    // Search filter
    const query = searchTerm.toLowerCase();
    const matchesSearch = 
      log.user.name.toLowerCase().includes(query) ||
      log.action.toLowerCase().includes(query) ||
      (log.report && log.report.title.toLowerCase().includes(query));

    return matchesUser && matchesAction && matchesDates && matchesSearch;
  });

  const getActionBadgeClass = (action: string) => {
    switch (action) {
      case 'created_report':
        return 'bg-orange-50 text-orange-700 border border-orange-200';
      case 'updated_report':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'soft_deleted_report':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'admin_deleted_report':
        return 'bg-red-50 text-red-700 border border-red-200';
      case 'restored_report':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'created_user':
        return 'bg-orange-50 text-orange-700 border border-orange-200';
      case 'activated_user':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'deactivated_user':
        return 'bg-red-50 text-red-700 border border-red-200';
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  const getActionLabel = (action: string) => {
    return action
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  return (
    <div className="space-y-6 flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <History className="h-8 w-8 text-orange-600" />
            Audit Logs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            A comprehensive, read-only ledger monitoring employee database actions.
          </p>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Text Search */}
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
              Search Text
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="h-4.5 w-4.5" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user, action, target..."
                className="block w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white text-xs transition-all"
              />
            </div>
          </div>

          {/* User Select */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
              Employee Filter
            </label>
            <div className="relative flex items-center">
              <UserIcon className="absolute left-3 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="block w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white text-xs transition-all appearance-none cursor-pointer"
              >
                <option value="all">All Employees</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email.split('@')[0]})
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Action Select */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
              Action Filter
            </label>
            <div className="relative flex items-center">
              <Activity className="absolute left-3 h-4.5 w-4.5 text-slate-400 pointer-events-none" />
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="block w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white text-xs transition-all appearance-none cursor-pointer"
              >
                <option value="all">All Actions</option>
                {actionsList.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Reset button */}
          <div className="flex items-end">
            <button
              onClick={handleResetFilters}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              Reset Filters
            </button>
          </div>
        </div>

        {/* Date Filters Row */}
        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <Calendar className="h-4.5 w-4.5 text-slate-400" />
            <span className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Date range:</span>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs cursor-pointer"
            />
            <span className="text-xs text-slate-400">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm flex-1 flex flex-col min-h-0">
        <div className="overflow-x-auto overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 shadow-xs">
              <tr className="text-slate-600 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-3.5 bg-slate-50">Timestamp</th>
                <th className="px-6 py-3.5 bg-slate-50">Employee</th>
                <th className="px-6 py-3.5 bg-slate-50">Action</th>
                <th className="px-6 py-3.5 bg-slate-50">Detail Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                    <Database className="h-10 w-10 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-medium">No activity log records match the search filters.</p>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{log.user.name}</p>
                        <p className="text-[10px] text-slate-500">{log.user.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getActionBadgeClass(log.action)}`}>
                        {getActionLabel(log.action)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-700">
                      {log.report ? (
                        <div className="flex items-center gap-1.5">
                          <span>Target Report:</span>
                          <span className="font-semibold text-sky-700">"{log.report.title}"</span>
                          <span className="text-[10px] text-slate-400">(ID: {log.report_id})</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No associated report metadata</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
