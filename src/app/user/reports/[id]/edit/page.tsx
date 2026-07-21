import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';
import prisma from 'src/lib/db';
import DashboardLayout from 'src/components/DashboardLayout';
import EditReportForm from './EditReportForm';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditReportPage({ params }: PageProps) {
  const session = await getSession();

  if (!session || session.role !== 'user') {
    redirect('/login');
  }

  const { id } = await params;
  const reportId = parseInt(id);

  if (isNaN(reportId)) {
    redirect('/user/reports');
  }

  const report = await prisma.report.findUnique({
    where: { id: reportId },
  });

  if (!report) {
    redirect('/user/reports');
  }

  // Security block: Users can only edit their own reports
  if (report.created_by !== session.id) {
    redirect('/user/reports');
  }

  const serializedReport = {
    id: report.id,
    title: report.title,
    category: report.category,
    description: report.description,
    solution: report.solution,
    file_url: report.file_url,
    is_draft: report.is_draft,
  };

  return (
    <DashboardLayout user={session}>
      <EditReportForm report={serializedReport} />
    </DashboardLayout>
  );
}
