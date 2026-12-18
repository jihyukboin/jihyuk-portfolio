import { ProjectCard } from './project-card';
import { getProjectAnchorId, getPortfolioContent } from '@/lib/portfolio';
import { sectionClass, sectionHeadingClass } from './portfolio-styles';

export async function ProjectsSection() {
  const { projects } = await getPortfolioContent();
  return (
    <section id="projects" className={sectionClass}>
      <h2 className={sectionHeadingClass}>프로젝트</h2>
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          id={getProjectAnchorId(project)}
          project={project}
        />
      ))}
    </section>
  );
}
