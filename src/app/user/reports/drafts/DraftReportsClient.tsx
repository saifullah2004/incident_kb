'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  publishDraftUserReportAction, 
  deleteDraftUserReportAction 
} from 'src/app/actions/userReports';
import { 
  FileEdit, 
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
  Send
} from 'lucide-react';

interface DraftReport {
  id: number;
  title: string;
  description: string;
  category: string;
  solution: string;
  file_url: string | null;
  created_by: number;
  is_draft: boolean;
  created_at: string;
  updated_at: string;
}

interface DraftReportsClientProps {
  drafts: DraftReport[];
  currentUser: {
    id: number;
    email: string;
  };
}

export default function DraftReportsClient({ drafts, currentUser }: DraftReportsClientProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [viewingDraft, setViewingDraft] = useState<DraftReport | null>(null);
  const [deletingDraft, setDeletingDraft] = useState<DraftReport | null>(null);
  const [publishingDraft, setPublishingDraft] = useState<DraftReport | null>(null);

  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const filteredDrafts = drafts.filter((d) => {
    const query = searchTerm.toLowerCase();
    return (
      d.title.toLowerCase().includes(query) ||
      d.description.toLowerCase().includes(query) ||
      d.solution.toLowerCase().includes(query) ||
      d.category.toLowerCase().includes(query)
    );
  });

  const handlePublish = async (draftId: number) => {
    setActionLoadingId(draftId);
    setPublishingDraft(null);
    const result = await publishDraftUserReportAction(draftId);
    setActionLoadingId(null);

    if (result.success) {
      setNotification({ type: 'success', message: result.success });
    } else if (result.error) {
      setNotification({ type: 'error', message: result.error });
    }
  };

  const handleDelete = async (draftId: number) => {
    setActionLoadingId(draftId);
    setDeletingDraft(null);
    const result = await deleteDraftUserReportAction(draftId);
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
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
          <FileEdit className="h-8 w-8 text-orange-600" />
          Draft Incident Reports
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Review, finish, or publish your saved incident report drafts.
        </p>
      </div>

      {/* Notification toast */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-5 py-4 rounded-xl border shadow-xl animate-in slide-in-from-top-5 duration-300 ${
          notification.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {notification.type === 'success' ? (
            <CheckCircle className="h-5 w-5 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
          )}
          <p className="text-sm font-semibold">{notification.message}</p>
        </div>
      )}

      {/* Search Filter */}
      <div className="relative max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="h-5 w-5" />
        </div>
        <input
          type="text"
          placeholder="Search drafts title, content, or category..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="block w-full pl-11 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 transition-all text-sm shadow-xs"
        />
      </div>

      {/* Drafts List */}
      <div className="grid grid-cols-1 gap-6 overflow-y-auto flex-1 min-h-0 pr-1 pb-4">
        {filteredDrafts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl py-16 text-center text-slate-400 shadow-sm">
            <FileEdit className="h-12 w-12 mx-auto mb-3 opacity-40" />
            <p className="text-base font-semibold text-slate-700">No draft reports found.</p>
            <p className="text-sm text-slate-500 mt-1">You can save any report as a draft when filling out the incident form.</p>
          </div>
        ) : (
          filteredDrafts.map((draft) => (
            <div
              key={draft.id}
              className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between md:items-start gap-6 hover:shadow-md transition-all"
            >
              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                    Draft
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeClass(draft.category)}`}>
                    {draft.category}
                  </span>
                  <span className="text-xs text-slate-500">
                    Last updated {new Date(draft.updated_at).toLocaleDateString()} {new Date(draft.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <h2 className="text-xl font-bold text-slate-900 tracking-tight truncate">
                  {draft.title || 'Untitled Draft'}
                </h2>
                <p className="text-sm text-slate-600 line-clamp-2">
                  {draft.description || 'No description provided yet.'}
                </p>
                
                {draft.file_url ? (
                  <div className="inline-flex items-center gap-1.5 text-xs text-orange-700 font-semibold bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200">
                    <FileText className="h-3.5 w-3.5" />
                    Attachment included
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-400 italic">
                    <FileText className="h-3.5 w-3.5" />
                    No attachment added
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end md:self-start">
                <button
                  onClick={() => setViewingDraft(draft)}
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer"
                  title="Preview draft"
                >
                  <Eye className="h-5 w-5" />
                </button>

                <Link
                  href={`/user/reports/${draft.id}/edit`}
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-orange-600 hover:bg-orange-50 transition-all cursor-pointer"
                  title="Edit draft"
                >
                  <Edit2 className="h-5 w-5" />
                </Link>

                <button
                  onClick={() => setPublishingDraft(draft)}
                  disabled={actionLoadingId === draft.id}
                  className="inline-flex items-center justify-center px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-semibold gap-1.5 transition-all cursor-pointer"
                  title="Publish draft to feed"
                >
                  {actionLoadingId === draft.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Publish
                    </>
                  )}
                </button>

                <button
                  onClick={() => setDeletingDraft(draft)}
                  disabled={actionLoadingId === draft.id}
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                  title="Delete draft"
                >
                  {actionLoadingId === draft.id ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Trash2 className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* View Detail Modal */}
      {viewingDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[85vh] shadow-2xl flex flex-col overflow-hidden relative">
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 bg-slate-50">
              <div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${getCategoryBadgeClass(viewingDraft.category)}`}>
                  {viewingDraft.category}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1.5">{viewingDraft.title || 'Untitled Draft'}</h3>
              </div>
              <button
                onClick={() => setViewingDraft(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-700">
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-4">
                <span>Draft Status</span>
                <span>Last Updated {new Date(viewingDraft.updated_at).toLocaleString()}</span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Incident Description</h4>
                <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl whitespace-pre-wrap leading-relaxed text-slate-800">
                  {viewingDraft.description || <span className="text-slate-400 italic">No description provided yet.</span>}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700">Resolution / Solution</h4>
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl whitespace-pre-wrap leading-relaxed text-slate-800">
                  {viewingDraft.solution || <span className="text-slate-400 italic">No resolution steps provided yet.</span>}
                </div>
              </div>

              {viewingDraft.file_url && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Attachment</h4>
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-sky-600" />
                      <span className="text-xs font-medium text-slate-700 truncate max-w-[250px] sm:max-w-sm">
                        {viewingDraft.file_url.split('/').pop()}
                      </span>
                    </div>
                    <a
                      href={viewingDraft.file_url}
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
            
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
              <button
                onClick={() => setViewingDraft(null)}
                className="px-5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Publish Modal Confirmation */}
      {publishingDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
                <Send className="h-6 w-6" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Publish Incident Report?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Are you ready to publish <span className="font-semibold text-slate-900">"{publishingDraft.title}"</span>?
                  This will make the incident article visible to all organization users on the Knowledge Feed.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-3">
                <button
                  onClick={() => setPublishingDraft(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handlePublish(publishingDraft.id)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
                >
                  Yes, Publish Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative">
            <div className="p-6 text-center space-y-4">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-50 border border-red-200 text-red-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Delete Draft Report?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Are you sure you want to delete <span className="font-semibold text-slate-900">"{deletingDraft.title || 'Untitled Draft'}"</span>?
                  This draft will be permanently removed.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-3">
                <button
                  onClick={() => setDeletingDraft(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deletingDraft.id)}
                  className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-all cursor-pointer shadow-sm"
                >
                  Yes, Delete Draft
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
