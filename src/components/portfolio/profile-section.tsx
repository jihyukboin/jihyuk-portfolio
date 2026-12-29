import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { profile } from '@/lib/portfolio';
import { textLinkClass } from './portfolio-styles';

const socialLinks = [
  { label: 'GitHub', href: profile.githubUrl },
  { label: 'LinkedIn', href: profile.linkedinUrl }
];

export function ProfileSection() {
  return (
    <section
      className="mt-[clamp(40px,6vw,64px)] flex items-center gap-5 sm:gap-9"
      aria-label="프로필 및 연락처"
    >
      <Image
        className="h-auto w-[clamp(72px,25vw,144px)] shrink-0 rounded-xl border border-[#e5e8eb]"
        src={profile.image}
        alt={`${profile.name} 프로필 사진`}
        width={354}
        height={472}
        sizes="(max-width: 576px) 25vw, 144px"
        quality={90}
        loading="eager"
      />
      <div className="min-w-0 text-[#191f28]">
        <h2 className="type-heading-2">{profile.name}</h2>
        <p className="mt-1 text-sm text-[#596575] sm:text-base">
          Full Stack Developer
        </p>
        <address className="mt-3 text-sm font-medium not-italic sm:mt-5 sm:text-base">
          <a
            className={`${textLinkClass} block max-w-full py-1 wrap-anywhere`}
            href={`mailto:${profile.email}`}
          >
            {profile.email}
          </a>
          <div className="flex flex-wrap gap-x-4 text-[#1b64da] sm:gap-x-6">
            {socialLinks.map(({ label, href }) => (
              <a
                key={href}
                className="inline-flex min-h-9 items-center gap-1 hover:underline"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
          </div>
        </address>
      </div>
    </section>
  );
}
