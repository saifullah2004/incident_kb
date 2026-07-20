'use client';

import { useActionState } from 'react';
import { updateUserReportAction } from 'src/app/actions/userReports';
import Link from 'next/link';
import { Edit2, ShieldAlert, Loader2, ArrowLeft } from 'lucide-react';

interface ReportData {
  id: number;
  title: string;
  category: string;
  description: string;
  solution: string;
}

interface EditReportFormProps {
  report: ReportData;
}

export default function EditReportForm({ report }: EditReportFormProps) {
  const [state, formAction, isPending] = useActionState(updateUserReportAction, null);

  const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back button */}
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
            <Edit2 className="h-7 w-7 text-sky-600" />
            Edit Incident Report
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Revise details, correction steps, or update logging details.
          </p>
        </div>

        <form action={formAction} className="space-y-6">
          <input type="hidden" name="id" value={report.id} />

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
                defaultValue={report.title}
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
                defaultValue={report.category}
              >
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
              defaultValue={report.description}
              placeholder="Provide a detailed log of the symptoms..."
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
              defaultValue={report.solution}
              placeholder="Explain step-by-step how the issue was fixed..."
              className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition-all text-sm leading-relaxed"
            />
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
                  Saving Changes...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
