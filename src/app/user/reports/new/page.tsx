import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';
import DashboardLayout from 'src/components/DashboardLayout';
import NewReportForm from './NewReportForm';

export const dynamic = 'force-dynamic';

export default async function NewReportPage() {
  const session = await getSession();

  if (!session || session.role !== 'user') {
    redirect('/login');
  }

  return (
    <DashboardLayout user={session}>
      <NewReportForm />
    </DashboardLayout>
  );
}
