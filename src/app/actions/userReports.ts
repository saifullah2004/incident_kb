'use server';

import prisma from 'src/lib/db';
import { getSession } from 'src/lib/auth';
import { logActivity } from 'src/lib/activity';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// Guard helper to verify standard active user
async function ensureUser() {
  const session = await getSession();
  if (!session) {
    throw new Error('Unauthorized');
  }
  // Verify account is active in database
  const user = await prisma.user.findUnique({
    where: { id: session.id }
  });
  if (!user || !user.is_active) {
    throw new Error('User account is inactive or deleted.');
  }
  return session;
}

export async function createUserReportAction(prevState: any, formData: FormData) {
  try {
    const session = await ensureUser();

    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const solution = formData.get('solution') as string;
    const file = formData.get('file') as File | null;

    if (!title || !category || !description || !solution) {
      return { error: 'All fields (title, category, description, solution) are required.' };
    }

    const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];
    if (!categories.includes(category)) {
      return { error: 'Invalid report category.' };
    }

    let fileUrl: string | null = null;

    // Handle secure file upload
    if (file && file.size > 0) {
      // Limit file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        return { error: 'File size must be under 5MB.' };
      }

      // Safe extensions white-list
      const allowedExtensions = ['.png', '.jpg', '.jpeg', '.pdf', '.txt', '.zip', '.log', '.docx'];
      const fileExtension = path.extname(file.name).toLowerCase();
      
      if (!allowedExtensions.includes(fileExtension)) {
        return { error: 'Upload rejected. Only images (PNG, JPG), PDFs, documents (DOCX), logs, text, and zip files are allowed.' };
      }

      // Ensure directory exists
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadDir, { recursive: true });

      // Generate random safe filename (UUID)
      const safeFilename = `${crypto.randomUUID()}${fileExtension}`;
      const filePath = path.join(uploadDir, safeFilename);

      // Write file
      const fileBytes = await file.arrayBuffer();
      const buffer = Buffer.from(fileBytes);
      await fs.writeFile(filePath, buffer);

      fileUrl = `/uploads/${safeFilename}`;
    }

    // Save report
    const newReport = await prisma.report.create({
      data: {
        title: title.trim(),
        category,
        description: description.trim(),
        solution: solution.trim(),
        file_url: fileUrl,
        created_by: session.id,
        is_deleted_by_user: false,
        is_deleted_by_admin: false,
      }
    });

    // Log action
    await logActivity(session.id, 'created_report', newReport.id);

    revalidatePath('/user/dashboard');
    revalidatePath('/user/reports');
  } catch (error: any) {
    if (error && error.digest && error.digest.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    console.error('Create report action error:', error);
    return { error: error.message || 'An unexpected error occurred.' };
  }

  // Redirect to reports list upon success
  redirect('/user/reports');
}

export async function updateUserReportAction(prevState: any, formData: FormData) {
  const id = parseInt(formData.get('id') as string);
  try {
    const session = await ensureUser();

    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const solution = formData.get('solution') as string;

    if (isNaN(id) || !title || !category || !description || !solution) {
      return { error: 'All fields are required.' };
    }

    // Fetch existing report
    const existing = await prisma.report.findUnique({
      where: { id }
    });

    if (!existing) {
      return { error: 'Report not found.' };
    }

    // Security check: must be owner
    if (existing.created_by !== session.id) {
      return { error: 'Access denied: You can only edit your own reports.' };
    }

    // Update
    await prisma.report.update({
      where: { id },
      data: {
        title: title.trim(),
        category,
        description: description.trim(),
        solution: solution.trim(),
      }
    });

    // Log action
    await logActivity(session.id, 'updated_report', id);

    revalidatePath('/user/dashboard');
    revalidatePath('/user/reports');
  } catch (error: any) {
    if (error && error.digest && error.digest.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    console.error('Update report action error:', error);
    return { error: error.message || 'An unexpected error occurred.' };
  }

  // Redirect back to reports on success
  redirect('/user/reports');
}

export async function softDeleteUserReportAction(reportId: number) {
  try {
    const session = await ensureUser();

    // Fetch report
    const report = await prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!report) {
      return { error: 'Report not found.' };
    }

    // Security check: must be owner
    if (report.created_by !== session.id) {
      return { error: 'Access denied: You can only delete your own reports.' };
    }

    // Soft delete
    await prisma.report.update({
      where: { id: reportId },
      data: { is_deleted_by_user: true }
    });

    // Log action
    await logActivity(session.id, 'soft_deleted_report', reportId);

    revalidatePath('/user/dashboard');
    revalidatePath('/user/reports');
    return { success: 'Report retracted from public view.' };
  } catch (error: any) {
    console.error('Soft delete report action error:', error);
    return { error: error.message || 'Failed to delete report.' };
  }
}
