import { getSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';

export default async function IndexPage() {
  const session = await getSession();
  if (!session) {
    redirect('/login');
  } else {
    redirect(session.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
  }
}
