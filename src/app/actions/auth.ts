'use server';

import prisma from 'src/lib/db';
import { verifyPassword, setSession, removeSession } from 'src/lib/auth';
import { redirect } from 'next/navigation';

export async function loginAction(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Please enter both email and password' };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return { error: 'Invalid email or password' };
    }

    if (!user.is_active) {
      return { error: 'Your account has been deactivated. Please contact an admin.' };
    }

    const isPasswordCorrect = await verifyPassword(password, user.password);
    if (!isPasswordCorrect) {
      return { error: 'Invalid email or password' };
    }

    // Set session cookie
    await setSession({
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });
  } catch (error: any) {
    // Next.js redirects throw an error, we should pass it along
    if (error && error.digest && error.digest.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    console.error('Login error:', error);
    return { error: 'An unexpected error occurred. Please try again.' };
  }

  // Redirect based on role
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (user) {
    redirect(user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
  }
}

export async function logoutAction() {
  await removeSession();
  redirect('/login');
}
