import AboutContent from '@/components/about-content.mdx';
import ProjectsList from '@/components/projects-content';
import ResumeContent from '@/components/resume-content';
// The writings section is off for now. See the section list below.
// import { WritingsList } from '@/components/ui/post-preview';
// import { getPostPreview } from '@/app/get-posts';
import type { SectionId } from '@/lib/sections';

// The about section reads as body text, so its paragraphs are larger than the
// paragraphs of a blog post.
const AboutParagraph = (props: React.ComponentProps<'p'>) => (
  <p className="my-10 text-base/7 first:mt-4 md:first:mt-10" {...props} />
);

/* The sticky nav covers the top of the window, so `scroll-mt-nav` stops an
   anchor scroll below it. The sections have no headings, and a space
   separates each one from the section before it. Half of that space is
   inside the section, so a scroll to it leaves a gap below the nav.
   Only the active section shows (see use-active-section.ts). */
const Section = ({
  id,
  children,
}: {
  id: SectionId;
  children: React.ReactNode;
}) => (
  <section
    id={id}
    aria-label={id}
    className="home-section scroll-mt-nav [&:not(:first-child)]:mt-10 [&:not(:first-child)]:pt-10"
  >
    {children}
  </section>
);

export default async function Home() {
  // const allPosts = await getPostPreview();

  return (
    <>
      <Section id="about">
        <div className="enter-stagger">
          <AboutContent components={{ p: AboutParagraph }} />
        </div>
      </Section>
      <Section id="projects">
        <ProjectsList />
      </Section>
      {/* <Section id="writings">
        <WritingsList allPosts={allPosts} />
      </Section> */}
      <Section id="resume">
        <ResumeContent />
      </Section>
    </>
  );
}
