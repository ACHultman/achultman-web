import { PageIntro, PageSeo } from '@components/Editorial';
import SignatureMark from '@components/SignatureMark';
import ContactForm from '@components/Contact/ContactForm';
import Link from 'next/link';

export default function Contact() {
    return (
        <>
            <PageSeo
                title="Contact"
                path="/contact"
                description="Get in touch with Adam Hultman about a role, a project, or a useful technical conversation."
            />
            <div className="page-container contact-page">
                <div>
                    <PageIntro label="Contact" title="Say something.">
                        It comes straight to me. No gatekeeper, no pitch deck.
                    </PageIntro>
                    <div className="personal-signoff">
                        <SignatureMark />
                    </div>
                </div>
                <div className="contact-form-wrap paper-mat">
                    <ContactForm />
                    <p className="form-privacy">
                        Please leave out anything confidential.{' '}
                        <Link href="/privacy">Contact privacy</Link>
                    </p>
                </div>
            </div>
        </>
    );
}
