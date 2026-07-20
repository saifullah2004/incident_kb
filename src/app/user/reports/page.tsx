import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';
import prisma from 'src/lib/db';
import DashboardLayout from 'src/components/DashboardLayout';
import PublicKnowledgeFeedClient from './PublicKnowledgeFeedClient';

export const dynamic = 'force-dynamic';

export default async function UserReportsPage() {
  const session = await getSession();

  if (!session || session.role !== 'user') {
    redirect('/login');
  }

  // Fetch all active, non-deleted reports from all users
  const reports = await prisma.report.findMany({
    where: {
      is_deleted_by_user: false,
      is_deleted_by_admin: false,
    },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      created_at: 'desc',
    },
  });

  // Serialize date objects for the client
  const serializedReports = reports.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description,
    category: r.category,
    solution: r.solution,
    file_url: r.file_url,
    created_by: r.created_by,
    is_deleted_by_user: r.is_deleted_by_user,
    is_deleted_by_admin: r.is_deleted_by_admin,
    created_at: r.created_at.toISOString(),
    updated_at: r.updated_at.toISOString(),
    user: {
      name: r.user.name,
      email: r.user.email,
    },
  }));

  return (
    <DashboardLayout user={session}>
      <PublicKnowledgeFeedClient reports={serializedReports} currentUser={session} />
    </DashboardLayout>
  );
}
