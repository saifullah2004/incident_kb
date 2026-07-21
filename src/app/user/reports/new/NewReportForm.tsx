'use client';

import { useActionState, useState } from 'react';
import { createUserReportAction } from 'src/app/actions/userReports';
import Link from 'next/link';
import { PlusCircle, ShieldAlert, Loader2, ArrowLeft, Upload, FileText, FileEdit, ChevronDown } from 'lucide-react';

export default function NewReportForm() {
  const [state, formAction, isPending] = useActionState(createUserReportAction, null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      if (!['.pdf', '.doc', '.docx'].includes(ext)) {
        alert('Invalid file format. Please select a PDF or Word document (.pdf, .doc, .docx).');
        e.target.value = '';
        setSelectedFile(null);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert('File size exceeds 10MB limit. Please choose a smaller file.');
        e.target.value = '';
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full h-full flex flex-col min-h-0 space-y-4">
      {/* Header link back */}
      <div className="flex-shrink-0">
        <Link
          href="/user/reports"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Knowledge Feed
        </Link>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 flex-shrink-0">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
              <PlusCircle className="h-7 w-7 text-orange-600" />
              File Incident Report
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Detail symptoms, environmental factors, resolution steps, and upload documentation.
            </p>
          </div>
        </div>

        <form action={formAction} className="flex-1 flex flex-col min-h-0 pt-6 overflow-hidden">
          {state?.error && (
            <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700 mb-4 flex-shrink-0">
              <ShieldAlert className="h-5 w-5 shrink-0 text-red-600" />
              <p className="font-medium">{state.error}</p>
            </div>
          )}

          {/* 2-Column Landscape Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1 min-h-0 overflow-y-auto pr-2 pb-4">
            {/* Left Column (Metadata & Attachment) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Incident Title <span className="text-rose-500">*</span>
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. MySQL replication lag on prod server"
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Category Tag <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    name="category"
                    required
                    className="block w-full px-4 py-3 pr-10 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer"
                    defaultValue=""
                  >
                    <option value="" disabled>Select category</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* File attachment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Upload Report Attachment <span className="text-rose-500">*</span>
                </label>
                
                <div className="p-6 border-2 border-slate-200 border-dashed rounded-2xl bg-slate-50/50 hover:border-orange-300 transition-all text-center">
                  <Upload className="mx-auto h-10 w-10 text-orange-600/70 mb-2" />
                  <div className="flex justify-center text-sm text-slate-600">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer rounded-md font-semibold text-orange-600 hover:text-orange-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-orange-500"
                    >
                      <span>Upload Report File</span>
                      <input
                        id="file-upload"
                        name="file"
                        type="file"
                        required
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="sr-only"
                        onChange={handleFileChange}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    PDF or Word files (.pdf, .doc, .docx) up to 10MB
                  </p>

                  {selectedFile && (
                    <div className="flex items-center justify-center gap-2 text-xs text-orange-700 bg-orange-50 px-3 py-2 rounded-xl border border-orange-200 mt-3 max-w-xs mx-auto">
                      <FileText className="h-4.5 w-4.5 shrink-0 text-orange-600" />
                      <span className="truncate">{selectedFile.name}</span>
                      <span className="text-[10px] text-slate-500 shrink-0">
                        ({(selectedFile.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column (Description & Solution) */}
            <div className="lg:col-span-7 space-y-6 flex flex-col">
              {/* Description */}
              <div className="flex-1 flex flex-col">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                  Incident Description (Details / Symptoms) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="description"
                  required
                  rows={5}
                  placeholder="Provide a detailed log of the symptoms, systems affected, error messages, and how it was discovered..."
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all text-sm leading-relaxed flex-1"
                />
              </div>

              {/* Solution */}
              <div className="flex-1 flex flex-col">
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider text-amber-700">
                  Resolution (How it was solved / Mitigation) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="solution"
                  required
                  rows={5}
                  placeholder="Explain step-by-step how the issue was fixed, command strings used, code changes, or temporary workarounds..."
                  className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-sm leading-relaxed flex-1"
                />
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 flex-shrink-0 mt-2">
            <Link
              href="/user/reports"
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              name="is_draft"
              value="true"
              formNoValidate
              disabled={isPending}
              className="inline-flex items-center justify-center px-5 py-2.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none gap-2 cursor-pointer"
            >
              <FileEdit className="h-4 w-4 text-slate-500" />
              Save as Draft
            </button>
            <button
              type="submit"
              name="is_draft"
              value="false"
              disabled={isPending}
              className="inline-flex items-center justify-center px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none gap-2 shadow-sm cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Logging Incident...
                </>
              ) : (
                'File Incident Report'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
