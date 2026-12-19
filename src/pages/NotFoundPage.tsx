import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { PageTransition } from '../components/PageTransition';

export default function NotFoundPage() {
  return (
    <PageTransition>
      <SeoHead
        title="Page Not Found | VendorsBrain"
        description="The page you are looking for could not be found."
        noIndex
      />
      <section className="max-w-3xl mx-auto px-6 py-32 text-center">
        <p className="font-mono text-sm text-[#5B3DF5] dark:text-[#22D3EE] tabular-nums">404</p>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#0E1020] dark:text-[#EDEEF5]">
          This route does not exist.
        </h1>
        <p className="mt-4 text-base text-[#4E5066] dark:text-[#ABAAB5]">
          The page may have been moved or renamed. Return home or explore our services and case studies.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#B6FF3B] text-[#121F00] text-sm font-semibold hover:bg-[#95DA03] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to home</span>
          </Link>
          <Link
            to="/contact"
            className="px-6 py-3 rounded-full border border-[#D4D6E4] dark:border-[#2F3038] text-sm font-medium text-[#0E1020] dark:text-[#EDEEF5] hover:border-[#7C5CFF]"
          >
            Contact us
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
