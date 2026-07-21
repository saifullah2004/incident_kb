'use client';

import { useActionState, useState } from 'react';
import { updateUserReportAction } from 'src/app/actions/userReports';
import Link from 'next/link';
import { Edit2, ShieldAlert, Loader2, ArrowLeft, Upload, FileText, FileEdit, Send, ChevronDown } from 'lucide-react';

interface ReportData {
  id: number;
  title: string;
  category: string;
  description: string;
  solution: string;
  file_url?: string | null;
  is_draft?: boolean;
}

interface EditReportFormProps {
  report: ReportData;
}

export default function EditReportForm({ report }: EditReportFormProps) {
  const [state, formAction, isPending] = useActionState(updateUserReportAction, null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds the maximum limit of 10MB.');
        e.target.value = '';
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full h-full flex flex-col min-h-0 space-y-4">
      {/* Back button */}
      <div className="flex-shrink-0">
        <Link
          href={report.is_draft ? "/user/reports/drafts" : "/user/reports"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {report.is_draft ? "Back to Draft Reports" : "Back to Knowledge Feed"}
        </Link>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 flex-shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                <Edit2 className="h-7 w-7 text-orange-600" />
                {report.is_draft ? 'Edit Incident Draft' : 'Edit Incident Report'}
              </h2>
              {report.is_draft && (
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                  Draft
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Revise details, symptoms, and resolution steps for this incident document.
            </p>
          </div>
        </div>

        <form action={formAction} className="flex-1 flex flex-col min-h-0 pt-6 overflow-hidden">
          <input type="hidden" name="id" value={report.id} />

          {state?.error && (
            <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 mb-4 flex-shrink-0">
              <ShieldAlert className="h-5 w-5 shrink-0 text-red-600" />
              <p className="font-medium">{state.error}</p>
            </div>
          )}

          {/* 2-Column Landscape Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0 overflow-y-auto pr-2 pb-4">
            {/* Left Column (Title, Category, File Upload) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Incident Title {!report.is_draft && <span className="text-rose-500">*</span>}
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  defaultValue={report.title}
                  placeholder="e.g. MySQL replication lag on prod server"
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Category Tag {!report.is_draft && <span className="text-rose-500">*</span>}
                </label>
                <div className="relative">
                  <select
                    name="category"
                    required={!report.is_draft}
                    className="block w-full px-4 py-3 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer"
                    defaultValue={report.category}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* File Attachment Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Report File Attachment (.pdf, .doc, .docx)
                </label>
                
                {report.file_url && !selectedFile && (
                  <div className="mb-3 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="h-4 w-4 text-orange-600 shrink-0" />
                      <span className="font-semibold text-slate-700 truncate">{report.file_url.split('/').pop()}</span>
                    </div>
                    <a href={report.file_url} target="_blank" download rel="noopener noreferrer" className="text-orange-600 font-bold hover:underline shrink-0">
                      View Existing
                    </a>
                  </div>
                )}

                <div className="relative border-2 border-dashed border-slate-200 hover:border-orange-400 bg-slate-50/50 rounded-2xl p-4 transition-all text-center group cursor-pointer">
                  <input
                    type="file"
                    name="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <Upload className="h-6 w-6 text-slate-400 group-hover:text-orange-600 transition-colors" />
                    {selectedFile ? (
                      <p className="text-xs font-semibold text-orange-700 truncate max-w-full">
                        Replacement: {selectedFile.name} ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </p>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-slate-700">
                          {report.file_url ? 'Click to replace existing file attachment' : 'Upload attachment document'}
                        </p>
                        <p className="text-[11px] text-slate-400">PDF, DOC, DOCX up to 10MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (Description & Solution) */}
            <div className="lg:col-span-7 space-y-6 flex flex-col">
              {/* Description */}
              <div className="flex-1 flex flex-col">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Incident Description (Details / Symptoms) {!report.is_draft && <span className="text-rose-500">*</span>}
                </label>
                <textarea
                  name="description"
                  required={!report.is_draft}
                  rows={5}
                  defaultValue={report.description}
                  placeholder="Provide a detailed log of the symptoms..."
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm leading-relaxed flex-1"
                />
              </div>

              {/* Solution */}
              <div className="flex-1 flex flex-col">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider text-amber-700">
                  Resolution (How it was solved / Mitigation) {!report.is_draft && <span className="text-rose-500">*</span>}
                </label>
                <textarea
                  name="solution"
                  required={!report.is_draft}
                  rows={5}
                  defaultValue={report.solution}
                  placeholder="Explain step-by-step how the issue was fixed..."
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-sm leading-relaxed flex-1"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 flex-shrink-0 mt-2">
            <Link
              href={report.is_draft ? "/user/reports/drafts" : "/user/reports"}
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all"
            >
              Cancel
            </Link>
            
            {report.is_draft ? (
              <>
                <button
                  type="submit"
                  name="action_type"
                  value="save_draft"
                  formNoValidate
                  disabled={isPending}
                  className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none gap-2 cursor-pointer"
                >
                  <FileEdit className="h-4 w-4 text-slate-500" />
                  Update Draft
                </button>
                <button
                  type="submit"
                  name="action_type"
                  value="publish"
                  disabled={isPending}
                  className="inline-flex items-center justify-center px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none gap-2 shadow-sm cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4.5 w-4.5 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Publish Report
                    </>
                  )}
                </button>
              </>
            ) : (
              <button
                type="submit"
                name="action_type"
                value="publish"
                disabled={isPending}
                className="inline-flex items-center justify-center px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none gap-2 shadow-sm cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="h-4.5 w-4.5 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
