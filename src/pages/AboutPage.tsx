import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GENERATED_ASSETS } from '../data/seedData';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';
import { SmartImage } from '../components/SmartImage';

const LEADERSHIP = [
  {
    initials: 'NB',
    name: 'Nadia Benali',
    role: 'Managing Partner & Strategy',
    bio: 'Leads enterprise discovery, ROI modeling, and long-term transformation partnerships across logistics, fintech, and commerce.',
  },
  {
    initials: 'AM',
    name: 'Arjun Mehta',
    role: 'Principal AI Architect',
    bio: 'Designs retrieval-augmented assistants, agent orchestration, evaluation suites, and cloud security architectures.',
  },
  {
    initials: 'CL',
    name: 'Clara Lindholm',
    role: 'Head of Automation & APIs',
    bio: 'Oversees resilient ERP/CRM middleware, Zapier/n8n workflows, webhook reliability, and human-in-the-loop operations.',
  },
  {
    initials: 'DO',
    name: 'Daniel Okafor',
    role: 'Director of Growth & SEO',
    bio: 'Directs paid acquisition across Google and Meta, server-side attribution, technical SEO, and AI search visibility.',
  },
];

const PRINCIPLES = [
  {
    num: '01',
    title: 'Production over demos',
    body: 'Every prototype is evaluated against real edge cases, latency budgets, and failure states before it ever touches a customer.',
  },
  {
    num: '02',
    title: 'Full client ownership',
    body: 'All source code, schemas, prompt benchmarks, and ad accounts live inside your infrastructure—never behind a proprietary gate.',
  },
  {
    num: '03',
    title: 'Measurable commercial truth',
    body: 'We tie every sprint to observable numbers: hours removed, tickets deflected, conversion lifted, and pipeline attributed.',
  },
  {
    num: '04',
    title: 'Security by default',
    body: 'Secrets remain server-side, inputs are sanitized, and database rules enforce least-privilege access from commit one.',
  },
];

export default function AboutPage() {
  const { settings } = useApp();

  return (
    <PageTransition>
      <SeoHead
        title={`About ${settings.brandName} — AI Solutions & Digital Agency`}
        description="Meet the engineers, automation architects, and growth strategists behind VendorsBrain."
      />

      <section className="pt-16 pb-16 border-b border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE]">About VendorsBrain</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
              {settings.aboutHeadline || 'Applied AI engineering paired with measurable commercial growth.'}
            </h1>
            <p className="text-base sm:text-lg text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
              {settings.aboutStory}
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] transition-colors"
              >
                <span>Meet the team on a call</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            {/* Gently scaled crop centers the twilight skyline conference studio and hides outer wall signage */}
            <div className="rounded-2xl overflow-hidden border border-[#D4D6E4] dark:border-[#2F3038] aspect-[4/3] bg-[#0A0C18] relative">
              <SmartImage
                src={GENERATED_ASSETS.studio}
                alt="VendorsBrain engineering studio during a twilight sprint review"
                loading="eager"
                className="w-full h-full object-cover object-center scale-[1.42]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#07080F]/45 via-transparent to-transparent pointer-events-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 border-b border-[#D4D6E4]/70 dark:border-[#2F3038]/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-12">
            Operating principles
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRINCIPLES.map((p) => (
              <div key={p.num} className="pt-6 border-t border-[#D4D6E4] dark:border-[#2F3038]">
                <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#B6FF3B] mb-3">{p.num}.</p>
                <h3 className="font-display text-lg font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                  {p.title}
                </h3>
                <p className="mt-2.5 text-sm text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                  {p.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="font-mono text-xs text-[#5B3DF5] dark:text-[#22D3EE] mb-3">Leadership</p>
            <h2 className="font-display text-3xl font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
              Senior practitioners on every engagement.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {LEADERSHIP.map((member) => (
              <div
                key={member.name}
                className="rounded-2xl border border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#0E1020] p-6 space-y-4"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7C5CFF]/25 to-[#22D3EE]/25 border border-[#7C5CFF]/35 flex items-center justify-center font-display text-sm font-bold text-[#5B3DF5] dark:text-[#EDEEF5]">
                  {member.initials}
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0E1020] dark:text-[#EDEEF5]">
                    {member.name}
                  </h3>
                  <p className="text-xs font-mono text-[#5B3DF5] dark:text-[#22D3EE] mt-0.5">
                    {member.role}
                  </p>
                </div>
                <p className="text-sm text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
