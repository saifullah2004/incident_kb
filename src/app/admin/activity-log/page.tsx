import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';
import prisma from 'src/lib/db';
import DashboardLayout from 'src/components/DashboardLayout';
import ActivityLogClient from './ActivityLogClient';

export const dynamic = 'force-dynamic';

export default async function AdminActivityLogPage() {
  const session = await getSession();

  if (!session || session.role !== 'admin') {
    redirect('/login');
  }

  // Fetch all activity logs
  const logs = await prisma.activityLog.findMany({
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      report: {
        select: {
          title: true,
        },
      },
    },
    orderBy: {
      timestamp: 'desc',
    },
  });

  // Fetch all users for the dropdown filter
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
    },
    orderBy: {
      name: 'asc',
    },
  });

  // Serialize date objects for the client
  const serializedLogs = logs.map((log) => ({
    id: log.id,
    user_id: log.user_id,
    action: log.action,
    report_id: log.report_id,
    timestamp: log.timestamp.toISOString(),
    user: {
      name: log.user.name,
      email: log.user.email,
    },
    report: log.report ? { title: log.report.title } : null,
  }));

  return (
    <DashboardLayout user={session}>
      <ActivityLogClient logs={serializedLogs} users={users} />
    </DashboardLayout>
  );
}
