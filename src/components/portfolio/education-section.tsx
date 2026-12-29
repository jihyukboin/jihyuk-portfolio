import { profile } from '@/lib/portfolio';
import { sectionClass, sectionHeadingClass } from './portfolio-styles';

export function EducationSection() {
  return (
    <section
      id="education"
      className={sectionClass}
      aria-labelledby="education-title"
    >
      <h2 id="education-title" className={sectionHeadingClass}>
        학력 및 교육
      </h2>
      <ul className="divide-y divide-[#e5e8eb]">
        {profile.education.map(({ name, detail, status }) => (
          <li
            key={name}
            className="flex items-baseline justify-between gap-4 py-5 first:pt-0 last:pb-0"
          >
            <div>
              <h3 className="type-heading-3 text-[#191f28]">{name}</h3>
              {detail && (
                <p className="mt-1 type-body-sm text-[#596575]">{detail}</p>
              )}
            </div>
            {status && (
              <span className="shrink-0 type-body-sm text-[#596575]">
                {status}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
