import Head from 'next/head';
import { FiArrowRight } from 'react-icons/fi';
import {
    LedgerIndex,
    PageIntro,
    PageSeo,
    TextLink,
} from '@components/Editorial';
import BreadcrumbJsonLd from '@components/BreadcrumbJsonLd';
import ConsultingEngagements from '@components/ConsultingEngagements';
import { getBaseUrl } from '../utils/baseUrl';

const baseUrl = getBaseUrl();
const title = 'AI & Software Consulting in Vancouver';
const description =
    'AI integration, workflow automation, and custom software development with Adam Hultman in Vancouver. Work directly with the engineer from scope through release.';

const services = [
    {
        id: 'ai-integration',
        title: 'AI integration',
        intro: 'Put AI where it saves someone time.',
        detail: 'I add drafting, summarizing, or sorting to the software your team already uses. That can mean retrieval-augmented generation (RAG) over approved sources or agents with limited permissions, human approval for important actions, and a fallback when the model gets stuck.',
        scope: 'Before we ship, I build an evaluation set from representative cases to check answer quality and task success. I measure slow responses (p95 latency) and cost per successful task, then tune retrieval or model routing if it helps without lowering quality.',
    },
    {
        id: 'internal-tools',
        title: 'Internal tools and workflow automation',
        intro: 'Start with the work someone does by hand every week.',
        detail: 'Maybe someone copies the same numbers into two tools, makes the same document from scratch, or chases approvals in a spreadsheet. I build software to take care of those steps.',
        scope: 'I follow the work from where the information comes in to whoever needs it at the other end. In the pilot, we compare handling time and exception rates with the manual process, counting time spent reviewing and correcting automated results.',
    },
    {
        id: 'custom-software',
        title: 'Custom software development',
        intro: 'Build the thing you can’t buy off the shelf.',
        detail: 'I can take a web app from the first sketch to release, or build the next piece of software you already have. I work on both what people see and what needs to run behind it.',
        scope: 'I work with TypeScript, React, Next.js, Python, and PostgreSQL. I leave tests and code your team can keep working with after I’ve gone.',
    },
];

export default function Consulting() {
    return (
        <>
            <PageSeo
                title={title}
                description={description}
                path="/consulting"
            />
            <BreadcrumbJsonLd
                items={[
                    { name: 'Home', url: baseUrl },
                    { name: 'Consulting', url: `${baseUrl}/consulting` },
                ]}
            />
            <Head>
                <script
                    key="consulting-jsonld"
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'Service',
                            '@id': `${baseUrl}/consulting#service`,
                            name: title,
                            description,
                            url: `${baseUrl}/consulting`,
                            serviceType: services.map(
                                (service) => service.title
                            ),
                            areaServed: { '@type': 'City', name: 'Vancouver' },
                            provider: {
                                '@type': 'Person',
                                '@id': `${baseUrl}/#person`,
                                name: 'Adam Hultman',
                                url: baseUrl,
                            },
                        }).replace(/</g, '\\u003c'),
                    }}
                />
            </Head>
            <div className="page-container consulting-page">
                <PageIntro
                    label="Independent consulting / Vancouver, BC"
                    title="AI and software consulting in Vancouver."
                >
                    I’m Adam. Show me the part of your week you’d rather not do
                    by hand, or the software you wish existed. I’ll help you
                    figure out what’s worth building, and I’ll be the person
                    building it. I’ve done that work for Canadian media teams
                    and the trades.
                </PageIntro>
                <div className="inline-actions consulting-actions">
                    <TextLink href="/contact" className="button-primary">
                        Discuss a project
                    </TextLink>
                    <a href="#scope-planner" className="text-link">
                        <span>Plan your scope</span>
                        <FiArrowRight aria-hidden="true" />
                    </a>
                </div>
                <nav className="section-nav" aria-label="Consulting services">
                    <a href="#engagements">Engagements</a>
                    {services.map((service) => (
                        <a key={service.id} href={`#${service.id}`}>
                            {service.id === 'internal-tools'
                                ? 'Workflow automation'
                                : service.title}
                        </a>
                    ))}
                </nav>
                <ConsultingEngagements />
                {services.map((service, index) => (
                    <section
                        key={service.id}
                        id={service.id}
                        className="work-section"
                    >
                        <div className="work-section-title">
                            <LedgerIndex>0{index + 1}</LedgerIndex>
                            <h2>{service.title}</h2>
                        </div>
                        <div className="work-section-content">
                            <p className="consulting-lead">{service.intro}</p>
                            <p>{service.detail}</p>
                            <p>{service.scope}</p>
                        </div>
                    </section>
                ))}
                <section className="about-row">
                    <h2>Production experience</h2>
                    <div className="prose">
                        <p>
                            At Assembly Digital, I built an LLM-powered
                            editorial system inside WordPress, used in
                            production by Canadian media teams. Editors could
                            use AI-assisted publishing within their existing
                            workflow.
                        </p>
                        <p>
                            At Island Temperature Controls, I developed a web
                            application for HVAC inventory and maintenance and
                            automated document generation from spreadsheet and
                            database records.
                        </p>
                        <p>
                            At Kopperfield, I work across web, mobile, and
                            backend software for electrical contractors. My
                            contributions include calculator integrations and
                            mobile job and photo workflows.
                        </p>
                        <div className="inline-actions">
                            <TextLink href="/work">Selected work</TextLink>
                            <TextLink href="/blog/ai-assisted-development-at-kopperfield">
                                How I review AI-assisted code
                            </TextLink>
                        </div>
                    </div>
                </section>
                <section className="about-row">
                    <h2>Working together</h2>
                    <div className="principles">
                        <div>
                            <h3>Agree on what we’re making first.</h3>
                            <p>
                                We talk through what you want to change, what
                                I’ll hand over, and what fits your budget and
                                timing. I’ll look at what you already use and
                                flag anything that might slow us down.
                            </p>
                        </div>
                        <div>
                            <h3>Work directly with me.</h3>
                            <p>
                                When you have a question, you’ll talk to the
                                person making the decisions and writing the
                                code. There’s no handoff between us.
                            </p>
                        </div>
                        <div>
                            <h3>Check that it made a difference.</h3>
                            <p>
                                We go back to the reason you called. Is there
                                less to type by hand? Are reviews faster? Can
                                people use the new feature? If we used AI, I’ll
                                also check what it does when it gets things
                                wrong.
                            </p>
                        </div>
                    </div>
                </section>
                <section className="about-row">
                    <h2>Questions about working together</h2>
                    <div className="principles">
                        <div>
                            <h3>Can you work with our existing software?</h3>
                            <p>
                                Yes. I’ll look at what you already use before
                                recommending anything new. Sometimes connecting
                                two tools or changing one screen is enough.
                            </p>
                        </div>
                        <div>
                            <h3>Does the project need AI?</h3>
                            <p>
                                Not necessarily. AI can help with things like
                                sorting notes or drafting replies. When the work
                                follows clear rules, simpler software is often
                                easier to look after.
                            </p>
                        </div>
                        <div>
                            <h3>How much will it cost?</h3>
                            <p>
                                It depends on what we build, what it needs to
                                connect to, and how much help you’ll need after
                                launch. If you have a budget range or a date in
                                mind, tell me and we’ll work from there.
                            </p>
                        </div>
                    </div>
                </section>
                <section className="about-row">
                    <h2>Let’s discuss your project.</h2>
                    <div className="prose">
                        <p>
                            Tell me what isn’t working the way you’d like, what
                            you use today, and when you need it to change. We
                            can figure out the rest together.
                        </p>
                        <p>
                            I’m in Vancouver, BC, and I do this work separately
                            from my role at Kopperfield.
                        </p>
                        <div className="inline-actions">
                            <TextLink
                                href="/contact"
                                className="button-primary"
                            >
                                Discuss a project
                            </TextLink>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
