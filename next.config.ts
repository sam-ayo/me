import type { NextConfig } from 'next';
import createMDX from '@next/mdx';
import { withContentCollections } from '@content-collections/next';

const nextConfig: NextConfig = {
  pageExtensions: ['js', 'jsx', 'md', 'mdx', 'ts', 'tsx'],
  // The Docker image for the Oracle Cloud VM runs the standalone server.
  output: 'standalone',
  // The site was one page per section. The old links open the home page at
  // the matching section.
  async redirects() {
    return [
      ...['about', 'projects', 'resume'].map((section) => ({
        source: `/${section}`,
        destination: `/#${section}`,
        permanent: true,
      })),
      /* The writings section is off for now, so its old link opens the top of
         the home page. The redirect is temporary, so browsers do not keep it
         when the section comes back. */
      { source: '/writings', destination: '/', permanent: false },
    ];
  },
};

const withMDX = createMDX({
  // Add markdown plugins here, as desired
});

export default withContentCollections(withMDX(nextConfig));
