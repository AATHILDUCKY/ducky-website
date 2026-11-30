import { PostEditor } from '@/components/post-editor';
import { siteUrl } from '@/lib/db';
import { getAdminLabels } from '@/lib/admin-labels';
export const metadata = { title: 'New post' };
export default async function NewPost() {
  const library = await getAdminLabels();
  return <PostEditor baseUrl={siteUrl()} library={library} />;
}
