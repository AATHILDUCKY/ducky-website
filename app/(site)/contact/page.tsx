import { ContactForm } from '@/components/contact-form';
import './contact.css';
import { ReferencePage } from '@/components/reference-page';
import { PageAd } from '@/components/page-ad';
export const metadata = {
  title: 'Contact',
  description:
    'Start a freelance project with Aathil Ahamed: web development, custom AI agents, application security, and video editing.',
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
