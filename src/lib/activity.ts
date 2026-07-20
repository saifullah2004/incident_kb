import prisma from 'src/lib/db';

export async function logActivity(userId: number, action: string, reportId?: number | null) {
  try {
    await prisma.activityLog.create({
      data: {
        user_id: userId,
        action,
        report_id: reportId || null,
      },
    });
  } catch (error) {
    console.error('Failed to write activity log entry:', error);
  }
}
