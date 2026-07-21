import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';
import prisma from 'src/lib/db';
import DashboardLayout from 'src/components/DashboardLayout';
import DraftReportsClient from 'src/app/user/reports/drafts/DraftReportsClient';

export const dynamic = 'force-dynamic';

export default async function DraftReportsPage() {
  const session = await getSession();

  if (!session || session.role !== 'user') {
    redirect('/login');
  }

  // Fetch all draft reports created by this user
  const drafts = await prisma.report.findMany({
    where: {
      created_by: session.id,
      is_draft: true,
      is_deleted_by_admin: false,
    },
    orderBy: {
      updated_at: 'desc',
    },
  });

  // Serialize date objects for client component
  const serializedDrafts = drafts.map((d) => ({
    id: d.id,
    title: d.title,
    description: d.description,
    category: d.category,
    solution: d.solution,
    file_url: d.file_url,
    created_by: d.created_by,
    is_draft: d.is_draft,
    created_at: d.created_at.toISOString(),
    updated_at: d.updated_at.toISOString(),
  }));

  return (
    <DashboardLayout user={session}>
      <DraftReportsClient drafts={serializedDrafts} currentUser={session} />
    </DashboardLayout>
  );
}
