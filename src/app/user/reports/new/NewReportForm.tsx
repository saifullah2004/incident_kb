'use client';

import { useActionState, useState } from 'react';
import { createUserReportAction } from 'src/app/actions/userReports';
import Link from 'next/link';
import { PlusCircle, ShieldAlert, Loader2, ArrowLeft, Upload, FileText } from 'lucide-react';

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
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header link back */}
      <div>
        <Link
          href="/user/reports"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-sky-600 transition-colors"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          Back to Knowledge Feed
        </Link>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <PlusCircle className="h-7 w-7 text-sky-600" />
            File Incident Report
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Detail the symptoms, environmental factors, and resolution steps for this incident.
          </p>
        </div>

        <form action={formAction} className="space-y-6">
          {state?.error && (
            <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              <ShieldAlert className="h-5 w-5 shrink-0 text-red-600" />
              <p className="font-medium">{state.error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Title */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                Incident Title
              </label>
              <input
                name="title"
                type="text"
                required
                placeholder="e.g. MySQL replication lag on prod server"
                className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
                Category Tag
              </label>
              <select
                name="category"
                required
                className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm appearance-none cursor-pointer"
                defaultValue=""
              >
                <option value="" disabled>Select category</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
              Incident Description (Details / Symptoms)
            </label>
            <textarea
              name="description"
              required
              rows={5}
              placeholder="Provide a detailed log of the symptoms, systems affected, error messages, and how it was discovered..."
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm leading-relaxed"
            />
          </div>

          {/* Solution */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider text-amber-700">
              Resolution (How it was solved / Mitigation)
            </label>
            <textarea
              name="solution"
              required
              rows={5}
              placeholder="Explain step-by-step how the issue was fixed, command strings used, code changes, or temporary workarounds..."
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-sm leading-relaxed"
            />
          </div>

          {/* File attachment */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">
              Upload Report
            </label>
            
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 border-dashed rounded-xl bg-slate-50/50 hover:border-slate-300 transition-colors">
              <div className="space-y-2 text-center">
                <Upload className="mx-auto h-10 w-10 text-slate-400" />
                <div className="flex text-sm text-slate-600">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer rounded-md font-semibold text-sky-600 hover:text-sky-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-sky-500"
                  >
                    <span>Upload Report</span>
                    <input
                      id="file-upload"
                      name="file"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="sr-only"
                      onChange={handleFileChange}
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-[10px] text-slate-400">
                  PDF or Word documents (.pdf, .doc, .docx) up to 5MB
                </p>

                {selectedFile && (
                  <div className="flex items-center justify-center gap-2 text-xs text-sky-700 bg-sky-50 px-3 py-1.5 rounded-lg border border-sky-200 max-w-xs mx-auto">
                    <FileText className="h-4.5 w-4.5 shrink-0 text-sky-600" />
                    <span className="truncate">{selectedFile.name}</span>
                    <span className="text-[10px] text-slate-500 shrink-0">
                      ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Link
              href="/user/reports"
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center justify-center px-5 py-2.5 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none gap-2 shadow-sm cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin" />
                  Logging Incident...
                </>
              ) : (
                'File Report'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
