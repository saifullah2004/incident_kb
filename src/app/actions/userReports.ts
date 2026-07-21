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
  const isDraft = formData.get('is_draft') === 'true';

  try {
    const session = await ensureUser();

    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const solution = formData.get('solution') as string;
    const file = formData.get('file') as File | null;

    if (isDraft) {
      if (!title || !title.trim()) {
        return { error: 'Please enter an Incident Title to save a draft.' };
      }
    } else {
      if (!title || !category || !description || !solution || !file || file.size === 0) {
        return { error: 'All fields (title, category, description, solution, and report attachment file) are required.' };
      }
    }

    const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];
    const validCategory = category && categories.includes(category) ? category : 'other';

    let fileUrl: string | null = null;

    // Handle secure file upload
    if (file && file.size > 0) {
      // Limit file size (10MB)
      if (file.size > 10 * 1024 * 1024) {
        return { error: 'File size must be under 10MB.' };
      }

      // Safe extensions white-list: PDF and Word documents only
      const allowedExtensions = ['.pdf', '.doc', '.docx'];
      const fileExtension = path.extname(file.name).toLowerCase();
      
      if (!allowedExtensions.includes(fileExtension)) {
        return { error: 'Upload rejected. Only PDF and Word documents (.pdf, .doc, .docx) are allowed.' };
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
        category: validCategory,
        description: description ? description.trim() : '',
        solution: solution ? solution.trim() : '',
        file_url: fileUrl,
        created_by: session.id,
        is_draft: isDraft,
        is_deleted_by_user: false,
        is_deleted_by_admin: false,
      }
    });

    // Log action
    await logActivity(session.id, isDraft ? 'created_draft' : 'created_report', newReport.id);

    revalidatePath('/user/dashboard');
    revalidatePath('/user/reports');
    revalidatePath('/user/reports/drafts');
  } catch (error: any) {
    if (error && error.digest && error.digest.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    console.error('Create report action error:', error);
    return { error: error.message || 'An unexpected error occurred.' };
  }

  // Redirect appropriately
  if (isDraft) {
    redirect('/user/reports/drafts');
  } else {
    redirect('/user/reports');
  }
}

export async function updateUserReportAction(prevState: any, formData: FormData) {
  const id = parseInt(formData.get('id') as string);
  const actionType = formData.get('action_type') as string; // 'save_draft', 'publish', or undefined/default
  const file = formData.get('file') as File | null;

  try {
    const session = await ensureUser();

    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const description = formData.get('description') as string;
    const solution = formData.get('solution') as string;

    if (isNaN(id)) {
      return { error: 'Invalid report ID.' };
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

    const isPublishing = actionType === 'publish' || (existing.is_draft && actionType !== 'save_draft');

    if (isPublishing) {
      if (!title || !title.trim() || !category || !description || !description.trim() || !solution || !solution.trim()) {
        return { error: 'All fields (title, category, description, solution) are required to publish the report.' };
      }
      if (!existing.file_url && (!file || file.size === 0)) {
        return { error: 'A report attachment file (.pdf, .doc, .docx) is required to publish.' };
      }
    } else {
      if (!title || !title.trim()) {
        return { error: 'Incident Title is required.' };
      }
    }

    let fileUrl = existing.file_url;

    // Handle new file upload if provided
    if (file && file.size > 0) {
      if (file.size > 10 * 1024 * 1024) {
        return { error: 'File size must be under 10MB.' };
      }

      const allowedExtensions = ['.pdf', '.doc', '.docx'];
      const fileExtension = path.extname(file.name).toLowerCase();
      
      if (!allowedExtensions.includes(fileExtension)) {
        return { error: 'Upload rejected. Only PDF and Word documents (.pdf, .doc, .docx) are allowed.' };
      }

      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      await fs.mkdir(uploadDir, { recursive: true });

      const safeFilename = `${crypto.randomUUID()}${fileExtension}`;
      const filePath = path.join(uploadDir, safeFilename);

      const fileBytes = await file.arrayBuffer();
      const buffer = Buffer.from(fileBytes);
      await fs.writeFile(filePath, buffer);

      fileUrl = `/uploads/${safeFilename}`;
    }

    const categories = ['bug', 'error', 'security attack', 'malicious file', 'other'];
    const validCategory = category && categories.includes(category) ? category : existing.category;

    const newIsDraft = isPublishing ? false : existing.is_draft;

    // Update
    await prisma.report.update({
      where: { id },
      data: {
        title: title.trim(),
        category: validCategory,
        description: description ? description.trim() : '',
        solution: solution ? solution.trim() : '',
        file_url: fileUrl,
        is_draft: newIsDraft,
      }
    });

    // Log action
    await logActivity(session.id, isPublishing ? 'published_report' : 'updated_report', id);

    revalidatePath('/user/dashboard');
    revalidatePath('/user/reports');
    revalidatePath('/user/reports/drafts');

    if (newIsDraft) {
      redirect('/user/reports/drafts');
    } else {
      redirect('/user/reports');
    }
  } catch (error: any) {
    if (error && error.digest && error.digest.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    console.error('Update report action error:', error);
    return { error: error.message || 'An unexpected error occurred.' };
  }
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
    revalidatePath('/user/reports/drafts');
    return { success: 'Report retracted from public view.' };
  } catch (error: any) {
    console.error('Soft delete report action error:', error);
    return { error: error.message || 'Failed to delete report.' };
  }
}

export async function publishDraftUserReportAction(reportId: number) {
  try {
    const session = await ensureUser();

    const report = await prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!report) {
      return { error: 'Draft report not found.' };
    }

    if (report.created_by !== session.id) {
      return { error: 'Access denied: You can only publish your own drafts.' };
    }

    // Ensure draft is complete before publishing
    if (!report.title || !report.category || !report.description || !report.solution || !report.file_url) {
      return { error: 'Draft cannot be published until all required fields (Title, Category, Description, Solution, Attachment) are completed. Please edit the draft first.' };
    }

    // Update draft to published
    await prisma.report.update({
      where: { id: reportId },
      data: { is_draft: false }
    });

    await logActivity(session.id, 'published_report', reportId);

    revalidatePath('/user/dashboard');
    revalidatePath('/user/reports');
    revalidatePath('/user/reports/drafts');
    return { success: 'Draft successfully published to Knowledge Feed.' };
  } catch (error: any) {
    console.error('Publish draft action error:', error);
    return { error: error.message || 'Failed to publish draft.' };
  }
}

export async function deleteDraftUserReportAction(reportId: number) {
  try {
    const session = await ensureUser();

    const report = await prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!report) {
      return { error: 'Draft report not found.' };
    }

    if (report.created_by !== session.id) {
      return { error: 'Access denied: You can only delete your own drafts.' };
    }

    await prisma.report.delete({
      where: { id: reportId }
    });

    await logActivity(session.id, 'deleted_draft', reportId);

    revalidatePath('/user/dashboard');
    revalidatePath('/user/reports');
    revalidatePath('/user/reports/drafts');
    return { success: 'Draft report permanently deleted.' };
  } catch (error: any) {
    console.error('Delete draft action error:', error);
    return { error: error.message || 'Failed to delete draft.' };
  }
}
