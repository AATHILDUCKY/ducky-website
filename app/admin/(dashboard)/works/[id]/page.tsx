import { notFound } from 'next/navigation';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import { getWork } from '@/lib/works';
import { WorkEditor } from '@/components/work-editor';
import { getAdminLabels } from '@/lib/admin-labels';
import '../works-admin.css';
export const metadata = { title: 'Edit project' };
export default async function AdminWork({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [work, library] = await Promise.all([getWork(id, true), getAdminLabels()]);
  if (!work) notFound();
  return <WorkEditor initial={work} library={library} />;
}
