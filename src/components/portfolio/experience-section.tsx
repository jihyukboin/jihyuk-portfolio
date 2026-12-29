import { profile } from '@/lib/portfolio';
import { sectionClass, sectionHeadingClass } from './portfolio-styles';

export function ExperienceSection() {
  const { company, role, startedOn, endLabel } = profile.experience;

  return (
    <section
      id="experience"
      className={sectionClass}
      aria-labelledby="experience-title"
    >
      <h2 id="experience-title" className={sectionHeadingClass}>
        경력
      </h2>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h3 className="type-heading-3 text-[#191f28]">{company}</h3>
          <p className="mt-1 type-body-sm text-[#596575]">{role}</p>
        </div>
        <p className="type-body-sm whitespace-nowrap text-[#596575]">
          <time dateTime={startedOn.replaceAll('.', '-')}>{startedOn}</time> ~{' '}
          {endLabel}
        </p>
      </div>
    </section>
  );
}
