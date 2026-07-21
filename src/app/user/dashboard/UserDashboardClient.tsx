'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { softDeleteUserReportAction } from 'src/app/actions/userReports';
import { 
  FileText, 
  PlusCircle, 
  Search, 
  Edit2, 
  Trash2, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  FolderOpen,
  Download,
  X,
  FileEdit
} from 'lucide-react';

interface Report {
  id: number;
  title: string;
  description: string;
  category: string;
  solution: string;
  file_url: string | null;
  created_by: number;
  is_draft?: boolean;
  is_deleted_by_user: boolean;
  is_deleted_by_admin: boolean;
  created_at: string;
  updated_at: string;
}

interface UserDashboardClientProps {
  reports: Report[];
  user: {
    id: number;
    name: string;
  };
}

export default function UserDashboardClient({ reports, user }: UserDashboardClientProps) {
  const [deletingReport, setDeletingReport] = useState<Report | null>(null);
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [isDeletingLoading, setIsDeletingLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const activeReports = reports.filter((r) => !r.is_deleted_by_user && !r.is_draft);
  const draftReportsCount = reports.filter((r) => r.is_draft && !r.is_deleted_by_user).length;
  const softDeletedReportsCount = reports.filter((r) => r.is_deleted_by_user).length;

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleDelete = async (reportId: number) => {
    setIsDeletingLoading(true);
    setDeletingReport(null);
    const result = await softDeleteUserReportAction(reportId);
    setIsDeletingLoading(false);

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
        return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'error':
        return 'bg-orange-50 text-orange-700 border border-orange-200';
      default:
        return 'bg-slate-100 text-slate-700 border border-slate-200';
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-full min-h-0">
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

      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Welcome back, {user.name}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Access shared organization incident logs or file a new resolution guide.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-sm font-medium text-slate-600">My Active Incidents</span>
            <p className="text-3xl font-extrabold text-slate-900">{activeReports.length}</p>
          </div>
          <div className="p-4 rounded-xl border border-orange-200 bg-orange-50 text-orange-600">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-sm font-medium text-slate-600">My Draft Reports</span>
            <p className="text-3xl font-extrabold text-slate-900">{draftReportsCount}</p>
            <p className="text-[10px] text-slate-500 font-medium">Saved, unpublished drafts</p>
          </div>
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
            <FileEdit className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-sm font-medium text-slate-600">My Retracted Reports</span>
            <p className="text-3xl font-extrabold text-slate-900">{softDeletedReportsCount}</p>
            <p className="text-[10px] text-slate-500 font-medium">Archived, visible to admins</p>
          </div>
          <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-600">
            <FolderOpen className="h-6 w-6" />
          </div>
        </div>

        {/* Quick Operations */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-1">
          <Link
            href="/user/reports/new"
            className="flex flex-col items-center justify-center p-4 bg-orange-50/60 border border-orange-200 hover:bg-orange-50 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all text-center gap-2 group cursor-pointer shadow-xs"
          >
            <PlusCircle className="h-6 w-6 text-orange-600 group-hover:animate-pulse" />
            <span className="text-xs font-semibold text-slate-800">Log Incident</span>
          </Link>
          <Link
            href="/user/reports"
            className="flex flex-col items-center justify-center p-4 bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all text-center gap-2 group cursor-pointer shadow-xs"
          >
            <Search className="h-6 w-6 text-slate-500 group-hover:text-orange-600" />
            <span className="text-xs font-semibold text-slate-800">Search Feed</span>
          </Link>
        </div>
      </div>

      {/* Reports Feed list */}
      <div className="space-y-4 flex-1 flex flex-col min-h-0">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <FileText className="h-5 w-5 text-indigo-600" />
          My Logged Incident Articles
        </h2>

        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-sm flex-1 flex flex-col min-h-0">
          <div className="overflow-x-auto overflow-y-auto flex-1">
            <table className="w-full text-left border-collapse relative">
              <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 shadow-xs">
                <tr className="text-slate-600 text-xs font-semibold uppercase tracking-wider">
                  <th className="px-6 py-4 bg-slate-50">Title</th>
                  <th className="px-6 py-4 bg-slate-50">Category</th>
                  <th className="px-6 py-4 bg-slate-50">Created Date</th>
                  <th className="px-6 py-4 bg-slate-50 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeReports.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                      <FileText className="h-10 w-10 mx-auto mb-2 opacity-40" />
                      <p className="text-sm font-medium">You haven't logged any active reports yet.</p>
                      <Link href="/user/reports/new" className="text-xs text-sky-600 hover:underline mt-1 inline-block">
                        Create your first report now.
                      </Link>
                    </td>
                  </tr>
                ) : (
                  activeReports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{report.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{report.description}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getCategoryBadgeClass(report.category)}`}>
                          {report.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(report.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => setViewingReport(report)}
                          className="inline-flex items-center justify-center p-2 rounded-lg bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 text-slate-600 transition-colors cursor-pointer"
                          title="View"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <Link
                          href={`/user/reports/${report.id}/edit`}
                          className="inline-flex items-center justify-center p-2 rounded-lg bg-slate-50 border border-slate-200 hover:bg-orange-50 hover:text-orange-600 text-slate-600 transition-colors cursor-pointer"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => setDeletingReport(report)}
                          disabled={isDeletingLoading}
                          className="inline-flex items-center justify-center p-2 rounded-lg bg-slate-50 border border-slate-200 hover:bg-amber-50 hover:text-amber-600 text-slate-600 transition-colors cursor-pointer"
                          title="Retract"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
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
                <span>By You</span>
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
                  This is a soft-delete: the report will be hidden from the public feed, but it will remain logged in the company database and can be reviewed or restored by an administrator.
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
