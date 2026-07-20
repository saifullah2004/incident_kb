'use server';

import prisma from 'src/lib/db';
import { getSession } from 'src/lib/auth';
import { logActivity } from 'src/lib/activity';
import { revalidatePath } from 'next/cache';

async function ensureAdmin() {
  const session = await getSession();
  if (!session || session.role !== 'admin') {
    throw new Error('Unauthorized');
  }
  return session;
}

export async function adminDeleteReportAction(reportId: number) {
  try {
    const admin = await ensureAdmin();

    await prisma.report.update({
      where: { id: reportId },
      data: { is_deleted_by_admin: true }
    });

    await logActivity(admin.id, 'admin_deleted_report', reportId);

    revalidatePath('/admin/reports');
    revalidatePath('/admin/dashboard');
    return { success: 'Report permanently deleted.' };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete report.' };
  }
}

export async function adminRestoreReportAction(reportId: number) {
  try {
    const admin = await ensureAdmin();

    await prisma.report.update({
      where: { id: reportId },
      data: { is_deleted_by_user: false, is_deleted_by_admin: false }
    });

    await logActivity(admin.id, 'restored_report', reportId);

    revalidatePath('/admin/reports');
    revalidatePath('/admin/dashboard');
    return { success: 'Report successfully restored.' };
  } catch (error: any) {
    return { error: error.message || 'Failed to restore report.' };
  }
}

export async function adminUpdateReportAction(prevState: any, formData: FormData) {
  try {
    const admin = await ensureAdmin();

    const id = parseInt(formData.get('id') as string);
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const solution = formData.get('solution') as string;

    if (!id || isNaN(id) || !title || !category || !description || !solution) {
      return { error: 'All fields are required.' };
    }

    await prisma.report.update({
      where: { id },
      data: {
        title: title.trim(),
        category,
        description: description.trim(),
        solution: solution.trim(),
      }
    });

    await logActivity(admin.id, 'updated_report', id);

    revalidatePath('/admin/reports');
    return { success: 'Report updated successfully.' };
  } catch (error: any) {
    return { error: error.message || 'Failed to update report.' };
  }
}
