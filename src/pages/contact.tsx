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
                    <PageIntro label="Contact" title="Write me a note.">
                        Tell me what’s on your mind. It can be about a role, a
                        project, or something you read here. It goes straight to
                        my inbox, and I read every message myself.
                    </PageIntro>
                    <div className="personal-signoff">
                        <p>Thanks for thinking of me.</p>
                        <SignatureMark />
                    </div>
                </div>
                <div className="contact-form-wrap paper-mat">
                    <ContactForm />
                    <p className="form-privacy">
                        Please leave out anything confidential.{' '}
                        <Link href="/privacy">How I handle your note</Link>
                    </p>
                </div>
            </div>
        </>
    );
}
