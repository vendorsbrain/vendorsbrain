import { Link } from 'react-router-dom';
import { Github, Instagram, Linkedin, Moon, Sun, Twitter, Youtube } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';
import { isExternalHttpUrl, safeHref } from '../utils/sanitize';

export function Footer() {
  const { services, settings, theme, toggleTheme } = useApp();
  const socials = settings.socialLinks || {};
  const year = new Date().getFullYear();

  const socialItems = [
    { key: 'linkedin', label: 'LinkedIn', href: socials.linkedin, Icon: Linkedin },
    { key: 'instagram', label: 'Instagram', href: socials.instagram, Icon: Instagram },
    { key: 'twitter', label: 'X (Twitter)', href: socials.twitter, Icon: Twitter },
    { key: 'github', label: 'GitHub', href: socials.github, Icon: Github },
    { key: 'youtube', label: 'YouTube', href: socials.youtube, Icon: Youtube },
  ].filter((item) => isExternalHttpUrl(item.href));

  return (
    <footer className="border-t border-[#D4D6E4] dark:border-[#2F3038] bg-[#FFFFFF] dark:bg-[#07080F]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand column */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" aria-label="VendorsBrain home">
              <BrandLogo logoUrl={settings.logoUrl} />
            </Link>
            <p className="text-sm text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed max-w-sm">
              {settings.footerTagline}
            </p>
            <div className="flex items-center gap-3 pt-2">
              {socialItems.map(({ key, label, href, Icon }) => (
                <a
                  key={key}
                  href={safeHref(href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`VendorsBrain on ${label}`}
                  className="inline-flex items-center justify-center w-11 h-11 md:w-10 md:h-10 rounded-xl border border-[#D4D6E4] dark:border-[#2F3038] text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#B6FF3B] hover:border-[#7C5CFF] dark:hover:border-[#22D3EE] transition-colors"
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Services column */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-4">
              Services
            </h3>
            <ul className="space-y-2.5 text-sm">
              {services.slice(0, 6).map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services/${service.slug}`}
                    className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company column */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/portfolio" className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors">
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact column */}
          <div className="lg:col-span-3 space-y-3 text-sm">
            <h3 className="font-display text-sm font-semibold text-[#0E1020] dark:text-[#EDEEF5] mb-4">
              Get in touch
            </h3>
            <p>
              <a
                href={safeHref(`mailto:${settings.contactEmail}`)}
                className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#5B3DF5] dark:hover:text-[#22D3EE] transition-colors"
              >
                {settings.contactEmail}
              </a>
            </p>
            {settings.contactPhone && (
              <p>
                <a
                  href={safeHref(`tel:${settings.contactPhone.replace(/[^+\d]/g, '')}`)}
                  className="text-[#4E5066] dark:text-[#ABAAB5] hover:text-[#5B3DF5] dark:hover:text-[#22D3EE] transition-colors tabular-nums"
                >
                  {settings.contactPhone}
                </a>
              </p>
            )}
            {settings.address?.trim() && (
              <p className="text-[#4E5066] dark:text-[#ABAAB5] leading-relaxed">{settings.address}</p>
            )}
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#D4D6E4]/80 dark:border-[#2F3038]/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#4E5066] dark:text-[#ABAAB5]">
          <p>&copy; {year} {settings.brandName || 'VendorsBrain'}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="/sitemap.xml" className="hover:text-[#0E1020] dark:hover:text-[#EDEEF5] transition-colors">
              Sitemap
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 min-h-[44px] md:min-h-0 px-3 py-1.5 rounded-lg border border-[#D4D6E4] dark:border-[#2F3038] text-[#0E1020] dark:text-[#EDEEF5] hover:border-[#7C5CFF] dark:hover:border-[#22D3EE] transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light theme</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark theme</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
