import { Plus } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { getAdminWorks } from '@/lib/works';
import { createWork } from '@/app/admin/works/actions';
import { WorksAdmin } from '@/components/works-admin';
import './works-admin.css';
export const metadata = { title: 'My works' };
export default async function AdminWorks() {
  await requireAdmin();
  const works = await getAdminWorks();
  return (
    <>
      <div className="admin-heading">
        <div>
          <span className="eyebrow">YOUR PORTFOLIO, IN ONE PLACE</span>
          <h1>
            My works<span className="accent">.</span>
          </h1>
          <p>Add your projects, share the process, and show clients what you can do.</p>
        </div>
        <form action={createWork}>
          <button type="submit" className="button button-dark">
            <Plus size={17} />
            Add project
          </button>
        </form>
      </div>
      <WorksAdmin works={works} />
    </>
  );
}
