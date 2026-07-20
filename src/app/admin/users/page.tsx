import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';
import prisma from 'src/lib/db';
import DashboardLayout from 'src/components/DashboardLayout';
import UserListClient from './UserListClient';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const session = await getSession();

  if (!session || session.role !== 'admin') {
    redirect('/login');
  }

  // Fetch all users
  const users = await prisma.user.findMany({
    orderBy: { created_at: 'desc' },
  });

  // Serialize dates to prevent client component serialization issues
  const serializedUsers = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    is_active: u.is_active,
    created_at: u.created_at.toISOString(),
  }));

  return (
    <DashboardLayout user={session}>
      <UserListClient users={serializedUsers} currentUser={session} />
    </DashboardLayout>
  );
}
