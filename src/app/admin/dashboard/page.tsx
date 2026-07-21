import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';
import prisma from 'src/lib/db';
import DashboardLayout from 'src/components/DashboardLayout';
import { Users, ShieldAlert, AlertTriangle, Activity, Database, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await getSession();
  
  // Double safety guard
  if (!session || session.role !== 'admin') {
    redirect('/login');
  }

  // Fetch stats in parallel
  const [
    totalReports,
    totalUsers,
    activeUsersCount,
    softDeletedReports,
    recentActivity
  ] = await Promise.all([
    prisma.report.count({
      where: { is_deleted_by_admin: false }
    }),
    prisma.user.count(),
    prisma.user.count({
      where: { is_active: true }
    }),
    prisma.report.count({
      where: {
        is_deleted_by_user: true,
        is_deleted_by_admin: false
      }
    }),
    prisma.activityLog.findMany({
      take: 5,
      orderBy: { timestamp: 'desc' },
      include: {
        user: {
          select: { name: true, email: true, role: true }
        },
        report: {
          select: { title: true }
        }
      }
    })
  ]);

  const inactiveUsersCount = totalUsers - activeUsersCount;

  const stats = [
    {
      name: 'Total Active Reports',
      value: totalReports,
      icon: ShieldAlert,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 border-orange-200'
    },
    {
      name: 'Registered Users',
      value: totalUsers,
      description: `${activeUsersCount} active / ${inactiveUsersCount} inactive`,
      icon: Users,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50 border-amber-200'
    },
    {
      name: 'User-Retracted Reports',
      value: softDeletedReports,
      description: 'Soft deleted by owner, visible to admin',
      icon: AlertTriangle,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50 border-amber-200'
    },
    {
      name: 'System Logs Count',
      value: await prisma.activityLog.count(),
      icon: Activity,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50 border-orange-200'
    }
  ];

  return (
    <DashboardLayout user={session}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Admin Overview</h1>
          <p className="mt-1 text-sm text-slate-600">
            Real-time server metrics, account control center, and complete audit logs.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.name}
                className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex items-center justify-between transition-all hover:shadow-md"
              >
                <div className="space-y-2">
                  <span className="text-sm font-medium text-slate-600">{stat.name}</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-slate-900">{stat.value}</span>
                  </div>
                  {stat.description && (
                    <p className="text-xs text-slate-500 font-medium">{stat.description}</p>
                  )}
                </div>
                <div className={`p-4 rounded-xl border ${stat.bgColor} ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Section */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Recent Activity List */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm lg:col-span-2 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-orange-600" />
                Recent System Activity
              </h2>
              <Link
                href="/admin/activity-log"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700 transition-colors"
              >
                Full Audit Trail
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="flow-root flex-1">
              {recentActivity.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center py-12 text-center text-slate-400">
                  <Database className="h-10 w-10 mb-2 opacity-40" />
                  <p className="text-sm">No activity recorded yet.</p>
                </div>
              ) : (
                <ul className="-mb-8">
                  {recentActivity.map((log, logIdx) => {
                    let badgeColor = 'bg-slate-100 text-slate-700';
                    let actionText = log.action;

                    if (log.action === 'created_report') {
                      badgeColor = 'bg-sky-50 text-sky-700 border border-sky-200';
                      actionText = 'Created report';
                    } else if (log.action === 'soft_deleted_report') {
                      badgeColor = 'bg-amber-50 text-amber-700 border border-amber-200';
                      actionText = 'Soft deleted report';
                    } else if (log.action === 'admin_deleted_report') {
                      badgeColor = 'bg-rose-50 text-rose-700 border border-rose-200';
                      actionText = 'Permanently deleted report';
                    } else if (log.action === 'created_user') {
                      badgeColor = 'bg-indigo-50 text-indigo-700 border border-indigo-200';
                      actionText = 'Created user account';
                    } else if (log.action === 'deactivated_user') {
                      badgeColor = 'bg-rose-50 text-rose-700 border border-rose-200';
                      actionText = 'Deactivated user';
                    } else if (log.action === 'activated_user') {
                      badgeColor = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
                      actionText = 'Activated user';
                    } else if (log.action === 'updated_report') {
                      badgeColor = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
                      actionText = 'Updated report';
                    }

                    return (
                      <li key={log.id}>
                        <div className="relative pb-8">
                          {logIdx !== recentActivity.length - 1 ? (
                            <span
                              className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                              aria-hidden="true"
                            />
                          ) : null}
                          <div className="relative flex space-x-3 items-start">
                            <div>
                              <span className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-700">
                                {log.user.name.charAt(0)}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                              <div>
                                <p className="text-sm text-slate-700">
                                  <span className="font-semibold text-slate-900">{log.user.name}</span>{' '}
                                  <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase mx-1 ${badgeColor}`}>
                                    {actionText}
                                  </span>{' '}
                                  {log.report && (
                                    <span className="font-medium text-orange-700">"{log.report.title}"</span>
                                  )}
                                </p>
                              </div>
                              <div className="text-right text-xs whitespace-nowrap text-slate-500">
                                <time dateTime={log.timestamp.toISOString()}>
                                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                                  {new Date(log.timestamp).toLocaleDateString()}
                                </time>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-6">
                <Database className="h-5 w-5 text-orange-600" />
                Quick Operations
              </h2>
              <div className="space-y-4">
                <Link
                  href="/admin/users"
                  className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl group transition-all"
                >
                  <div>
                    <span className="block text-sm font-semibold text-slate-800">User Control</span>
                    <span className="block text-xs text-slate-500">Add employees, activate/deactivate logs</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-orange-600 transition-colors" />
                </Link>
                <Link
                  href="/admin/reports"
                  className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl group transition-all"
                >
                  <div>
                    <span className="block text-sm font-semibold text-slate-800">Knowledge Moderation</span>
                    <span className="block text-xs text-slate-500">Review, restore, and delete incident reports</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-orange-600 transition-colors" />
                </Link>
                <Link
                  href="/admin/activity-log"
                  className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl group transition-all"
                >
                  <div>
                    <span className="block text-sm font-semibold text-slate-800">System Logs</span>
                    <span className="block text-xs text-slate-500">View and audit all historical logs</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-orange-600 transition-colors" />
                </Link>
              </div>
            </div>
            <div className="mt-8 border-t border-slate-100 pt-4 text-center text-[10px] text-slate-400 font-medium">
              Logged in as System Administrator ({session.email})
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
