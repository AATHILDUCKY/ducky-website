import { ContactForm } from '@/components/contact-form';
import './contact.css';
import { ReferencePage } from '@/components/reference-page';
import { PageAd } from '@/components/page-ad';
export const metadata = {
  title: 'Contact',
  description:
    'Start a project with Aathil: web development, custom AI agents, automation scripts, reusable agentic skills, application security, and video editing.',
  alternates: { canonical: '/contact' },
};
export default function Page() {
  return (
    <>
      <ReferencePage name="contact" />
      <ContactForm />
      <PageAd contained />
    </>
  );
}
