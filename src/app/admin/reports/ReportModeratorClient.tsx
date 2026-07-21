'use client';

import { useState, useActionState, useEffect } from 'react';
import { 
  adminDeleteReportAction, 
  adminRestoreReportAction, 
  adminUpdateReportAction 
} from 'src/app/actions/adminReports';
import { 
  ShieldAlert, 
  Search, 
  Eye, 
  Edit2, 
  Trash2, 
  RotateCcw, 
  FileText, 
  Download, 
  X, 
  AlertTriangle,
  CheckCircle,
  Loader2,
  Filter,
  ChevronDown
} from 'lucide-react';

interface Report {
  id: number;
  title: string;
  description: string;
  category: string;
  solution: string;
  file_url: string | null;
  created_by: number;
  is_deleted_by_user: boolean;
  is_deleted_by_admin: boolean;
  created_at: string;
  updated_at: string;
  user: {
    name: string;
    email: string;
  };
}

interface ReportModeratorClientProps {
  reports: Report[];
}

export default function ReportModeratorClient({ reports }: ReportModeratorClientProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modals state
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [deletingReport, setDeletingReport] = useState<Report | null>(null);

  // Loading states
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Form state for editing
  const [editState, editFormAction, isEditPending] = useActionState(async (prevState: any, formData: FormData) => {
    const res = await adminUpdateReportAction(prevState, formData);
    if (res.success) {
      setEditingReport(null);
      setNotification({ type: 'success', message: res.success });
      return null;
    } else if (res.error) {
      return { error: res.error };
    }
    return null;
  }, null);

  // Auto clear notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Categories helper
  const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];

  // Filter reports
  const filteredReports = reports.filter((r) => {
    // Tab filter
    const matchesTab = activeTab === 'active' ? !r.is_deleted_by_user : r.is_deleted_by_user;
    
    // Category filter
    const matchesCategory = categoryFilter === 'all' || r.category === categoryFilter;

    // Search filter
    const matchesSearch = 
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.solution.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.user.email.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesTab && matchesCategory && matchesSearch;
  });

  const handleDelete = async (reportId: number) => {
    setActionLoadingId(reportId);
    setDeletingReport(null);
    const result = await adminDeleteReportAction(reportId);
    setActionLoadingId(null);

    if (result.success) {
      setNotification({ type: 'success', message: result.success });
    } else if (result.error) {
      setNotification({ type: 'error', message: result.error });
    }
  };

  const handleRestore = async (reportId: number) => {
    setActionLoadingId(reportId);
    const result = await adminRestoreReportAction(reportId);
    setActionLoadingId(null);

    if (result.success) {
      setNotification({ type: 'success', message: result.success });
    } else if (result.error) {
      setNotification({ type: 'error', message: result.error });
    }
  };

  // Helper for category badge styling in light theme
  const getCategoryBadgeClass = (category: string) => {
    switch (category.toLowerCase()) {
      case 'security attack':
        return 'bg-red-50 text-red-700 border border-red-200';
      case 'malicious file':
        return 'bg-orange-50 text-orange-700 border border-orange-200';
      case 'bug':
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'error':
        return 'bg-orange-50 text-orange-700 border border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <ShieldAlert className="h-8 w-8 text-orange-600" />
            Knowledge Moderation
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Audit, modify, and permanently remove incident documents from the central database.
          </p>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-4 rounded-xl border shadow-xl animate-in slide-in-from-top-5 duration-300 ${
          notification.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <ShieldAlert className="h-5 w-5 shrink-0 text-red-600" />
          )}
          <p className="text-sm font-semibold">{notification.message}</p>
        </div>
      )}

      {/* Tabs Layout */}
      <div className="border-b border-slate-200 flex">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-6 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'active'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Active Database Feed ({reports.filter((r) => !r.is_deleted_by_user).length})
        </button>
        <button
          onClick={() => setActiveTab('archived')}
          className={`px-6 py-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
            activeTab === 'archived'
              ? 'border-orange-600 text-orange-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          User-Retracted Archive ({reports.filter((r) => r.is_deleted_by_user).length})
        </button>
      </div>

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            placeholder="Search reports title, content, users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm shadow-xs"
          />
        </div>

        {/* Category filter */}
        <div className="relative w-full sm:w-52 flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400 shrink-0" />
          <div className="relative flex-1">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="block w-full px-3 py-2 pr-8 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm appearance-none cursor-pointer shadow-xs"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c.charAt(0).toUpperCase() + c.slice(1)}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Reports Feed list */}
      <div className="grid grid-cols-1 gap-6 overflow-y-auto flex-1 min-h-0 pr-1 pb-4">
        {filteredReports.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center text-slate-400 shadow-sm">
            <ShieldAlert className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p className="text-base font-semibold text-slate-700">No matching reports found.</p>
          </div>
        ) : (
          filteredReports.map((report) => (
            <div
              key={report.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between md:items-start gap-6 hover:shadow-md transition-all"
            >
              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeClass(report.category)}`}>
                    {report.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    Logged by <span className="font-semibold text-slate-700">{report.user.name}</span> on{' '}
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900 tracking-tight truncate">{report.title}</h2>
                <p className="text-sm text-slate-600 line-clamp-2">{report.description}</p>
                
                {report.file_url && (
                  <div className="inline-flex items-center gap-1.5 text-xs text-orange-700 font-semibold bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200">
                    <FileText className="h-3.5 w-3.5" />
                    Attachment included
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end md:self-start">
                <button
                  onClick={() => setViewingReport(report)}
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer"
                  title="View report detail"
                >
                  <Eye className="h-5 w-5" />
                </button>
                
                {activeTab === 'active' ? (
                  <>
                    <button
                      onClick={() => setEditingReport(report)}
                      className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-orange-600 hover:bg-orange-50 transition-all cursor-pointer"
                      title="Edit report"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setDeletingReport(report)}
                      disabled={actionLoadingId === report.id}
                      className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                      title="Permanently delete report"
                    >
                      {actionLoadingId === report.id ? (
                        <Loader2 className="h-5 w-5 animate-spin text-rose-600" />
                      ) : (
                        <Trash2 className="h-5 w-5" />
                      )}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleRestore(report.id)}
                      disabled={actionLoadingId === report.id}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold transition-all cursor-pointer"
                      title="Restore report to public feed"
                    >
                      {actionLoadingId === report.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <RotateCcw className="h-4 w-4" />
                          Restore
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setDeletingReport(report)}
                      disabled={actionLoadingId === report.id}
                      className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                      title="Permanently delete report"
                    >
                      {actionLoadingId === report.id ? (
                        <Loader2 className="h-5 w-5 animate-spin" />
                      ) : (
                        <Trash2 className="h-5 w-5" />
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* View Detail Modal */}
      {viewingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[85vh] shadow-2xl flex flex-col overflow-hidden relative">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50">
              <div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeClass(viewingReport.category)}`}>
                  {viewingReport.category}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1.5">{viewingReport.title}</h3>
              </div>
              <button
                onClick={() => setViewingReport(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-700">
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-4">
                <span>Logged by {viewingReport.user.name} ({viewingReport.user.email})</span>
                <span>Created {new Date(viewingReport.created_at).toLocaleString()}</span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Incident Description</h4>
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl whitespace-pre-wrap leading-relaxed text-slate-800">
                  {viewingReport.description}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">Resolution / Solution Found</h4>
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl whitespace-pre-wrap leading-relaxed text-slate-800">
                  {viewingReport.solution}
                </div>
              </div>

              {viewingReport.file_url && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Attachment</h4>
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-orange-600" />
                      <span className="text-xs font-medium text-slate-700 truncate max-w-[250px] sm:max-w-sm">
                        {viewingReport.file_url.split('/').pop()}
                      </span>
                    </div>
                    <a
                      href={viewingReport.file_url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-orange-700 text-xs font-semibold rounded-lg border border-orange-200 transition-all"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </a>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setViewingReport(null)}
                className="px-5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden relative">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Edit2 className="h-5 w-5 text-orange-600" />
                Edit Incident Report
              </h3>
              <button
                onClick={() => setEditingReport(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form action={editFormAction} className="flex-1 flex flex-col overflow-hidden">
              <input type="hidden" name="id" value={editingReport.id} />
              
              <div className="p-6 overflow-y-auto space-y-4 flex-1 text-slate-700">
                {editState?.error && (
                  <div className="flex items-center gap-2.5 rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-700">
                    <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                    <p>{editState.error}</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                      Report Title
                    </label>
                    <input
                      name="title"
                      type="text"
                      required
                      defaultValue={editingReport.title}
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                      Category
                    </label>
                    <select
                      name="category"
                      defaultValue={editingReport.category}
                      className="block w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Incident Description (Symptoms / Environment / Details)
                  </label>
                  <textarea
                    name="description"
                    rows={5}
                    required
                    defaultValue={editingReport.description}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 uppercase tracking-wider text-amber-700">
                    Resolution / Solution
                  </label>
                  <textarea
                    name="solution"
                    rows={5}
                    required
                    defaultValue={editingReport.solution}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingReport(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isEditPending}
                  className="inline-flex items-center justify-center px-4 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none gap-2 shadow-sm cursor-pointer"
                >
                  {isEditPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Changes'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-50 border border-red-200 text-red-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Permanently Delete Report?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Are you sure you want to delete <span className="font-semibold text-slate-900">"{deletingReport.title}"</span>?
                  This action is irreversible. It will be hidden from everyone and cannot be recovered by standard users.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-3">
                <button
                  onClick={() => setDeletingReport(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deletingReport.id)}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
                >
                  Yes, Delete Permanently
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
