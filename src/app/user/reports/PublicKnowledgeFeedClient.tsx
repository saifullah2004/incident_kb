'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { softDeleteUserReportAction } from 'src/app/actions/userReports';
import { 
  ShieldAlert, 
  Search, 
  Eye, 
  Edit2, 
  Trash2, 
  FileText, 
  Download, 
  X, 
  AlertTriangle,
  CheckCircle,
  Loader2,
  Filter,
  BookOpen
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

interface PublicKnowledgeFeedClientProps {
  reports: Report[];
  currentUser: {
    id: number;
    email: string;
  };
}

export default function PublicKnowledgeFeedClient({ reports, currentUser }: PublicKnowledgeFeedClientProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modals state
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [deletingReport, setDeletingReport] = useState<Report | null>(null);

  // Loading states
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Auto clear notifications
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];

  // Filter reports
  const filteredReports = reports.filter((r) => {
    const matchesCategory = categoryFilter === 'all' || r.category === categoryFilter;

    const query = searchTerm.toLowerCase();
    const matchesSearch = 
      r.title.toLowerCase().includes(query) ||
      r.description.toLowerCase().includes(query) ||
      r.solution.toLowerCase().includes(query) ||
      r.user.name.toLowerCase().includes(query) ||
      r.user.email.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  const handleDelete = async (reportId: number) => {
    setActionLoadingId(reportId);
    setDeletingReport(null);
    const result = await softDeleteUserReportAction(reportId);
    setActionLoadingId(null);

    if (result.success) {
      setNotification({ type: 'success', message: result.success });
    } else if (result.error) {
      setNotification({ type: 'error', message: result.error });
    }
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category.toLowerCase()) {
      case 'security attack':
        return 'bg-red-50 text-red-700 border border-red-200';
      case 'malicious file':
        return 'bg-orange-50 text-orange-700 border border-orange-200';
      case 'bug':
        return 'bg-indigo-50 text-indigo-700 border border-indigo-200';
      case 'error':
        return 'bg-sky-50 text-sky-700 border border-sky-200';
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <BookOpen className="h-8 w-8 text-sky-600" />
            Knowledge Feed
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, reference, and download organization incident resolutions.
          </p>
        </div>
        <Link
          href="/user/reports/new"
          className="inline-flex items-center justify-center px-4 py-3 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-sm font-semibold rounded-xl transition-all shadow-md active:scale-95 gap-2 cursor-pointer"
        >
          File Incident Report
        </Link>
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

      {/* Filters bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-5 w-5" />
          </div>
          <input
            type="text"
            placeholder="Search reports title, content, authors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all text-sm shadow-xs"
          />
        </div>

        {/* Category filter */}
        <div className="relative w-full sm:w-48 flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400 shrink-0" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="block w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all text-sm appearance-none cursor-pointer shadow-xs"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reports Feed list */}
      <div className="grid grid-cols-1 gap-6">
        {filteredReports.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center text-slate-400 shadow-sm">
            <FileText className="h-12 w-12 mx-auto mb-3 opacity-40 animate-pulse" />
            <p className="text-base font-semibold text-slate-700">No incident articles found.</p>
            <p className="text-sm text-slate-500 mt-1">Try tweaking your search inputs or category labels.</p>
          </div>
        ) : (
          filteredReports.map((report) => {
            const isOwner = report.created_by === currentUser.id;
            return (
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
                      By <span className="font-semibold text-slate-700">{isOwner ? 'You' : report.user.name}</span> on{' '}
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900 tracking-tight truncate">{report.title}</h2>
                  <p className="text-sm text-slate-600 line-clamp-2">{report.description}</p>
                  
                  {report.file_url && (
                    <div className="inline-flex items-center gap-1.5 text-xs text-sky-700 font-semibold bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">
                      <FileText className="h-3.5 w-3.5" />
                      Attachment included
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end md:self-start">
                  <button
                    onClick={() => setViewingReport(report)}
                    className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer"
                    title="View resolution detail"
                  >
                    <Eye className="h-5 w-5" />
                  </button>
                  
                  {isOwner && (
                    <>
                      <Link
                        href={`/user/reports/${report.id}/edit`}
                        className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-sky-600 hover:bg-sky-50 transition-all"
                        title="Edit my report"
                      >
                        <Edit2 className="h-5 w-5" />
                      </Link>
                      <button
                        onClick={() => setDeletingReport(report)}
                        disabled={actionLoadingId === report.id}
                        className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-amber-600 hover:bg-amber-50 transition-all cursor-pointer"
                        title="Retract my report"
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
            );
          })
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
                <span>By {viewingReport.created_by === currentUser.id ? 'You' : viewingReport.user.name} ({viewingReport.user.email})</span>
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
                      <FileText className="h-5 w-5 text-sky-600" />
                      <span className="text-xs font-medium text-slate-700 truncate max-w-[250px] sm:max-w-sm">
                        {viewingReport.file_url.split('/').pop()}
                      </span>
                    </div>
                    <a
                      href={viewingReport.file_url}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold rounded-lg border border-sky-200 transition-all"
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

      {/* Delete Confirmation Modal */}
      {deletingReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-amber-50 border border-amber-200 text-amber-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Retract Incident Report?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Are you sure you want to retract <span className="font-semibold text-slate-900">"{deletingReport.title}"</span>?
                  This will soft-delete the report, hiding it from the public feed. The article remains logged in the company database and can be reviewed or restored by an administrator.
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
                  className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
                >
                  Yes, Retract Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
