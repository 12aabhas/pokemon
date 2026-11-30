import { defineConfig } from 'vite';

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1] || '';
const isUserOrOrgSite = repository.endsWith('.github.io');
const base = process.env.GITHUB_ACTIONS === 'true' && repository && !isUserOrOrgSite
  ? `/${repository}/`
  : '/';

export default defineConfig({
  base,
  server: {
    host: '0.0.0.0',
    // The preview is served from a per-session *.e2b.app hostname.
    allowedHosts: ['.e2b.app']
  }
});
