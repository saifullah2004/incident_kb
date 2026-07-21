'use server';

import prisma from 'src/lib/db';
import { getSession, hashPassword } from 'src/lib/auth';
import { logActivity } from 'src/lib/activity';
import { revalidatePath } from 'next/cache';

// Helper to ensure request is from an authorized admin
async function ensureAdmin() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    throw new Error('Unauthorized access');
  }
  return session;
}

export async function createUserAction(prevState: any, formData: FormData) {
  try {
    const admin = await ensureAdmin();

    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as 'admin' | 'user';

    if (!name || !email || !password || !role) {
      return { error: 'All fields are required.' };
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Strict email format validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(normalizedEmail)) {
      return { error: 'Please enter a valid email address (e.g. employee@gmail.com).' };
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });

    if (existingUser) {
      return { error: 'A user with this email address already exists.' };
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role,
        is_active: true,
      }
    });

    // Write audit trail
    await logActivity(admin.id, 'created_user');

    revalidatePath('/admin/users');
    return { success: 'User account created successfully!' };
  } catch (error: any) {
    console.error('Create user action error:', error);
    return { error: error.message || 'An unexpected error occurred.' };
  }
}

export async function toggleUserStatusAction(userId: number, currentStatus: boolean) {
  try {
    const admin = await ensureAdmin();

    // Prevent self-deactivation
    if (userId === admin.id) {
      return { error: 'You cannot deactivate your own admin account.' };
    }

    const updatedStatus = !currentStatus;

    await prisma.user.update({
      where: { id: userId },
      data: { is_active: updatedStatus }
    });

    // Write audit trail
    const action = updatedStatus ? 'activated_user' : 'deactivated_user';
    await logActivity(admin.id, action);

    revalidatePath('/admin/users');
    return { success: `User status changed to ${updatedStatus ? 'Active' : 'Inactive'}.` };
  } catch (error: any) {
    console.error('Toggle status action error:', error);
    return { error: error.message || 'An unexpected error occurred.' };
  }
}
