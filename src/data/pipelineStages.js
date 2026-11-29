import Github from '../components/GithubIcon';
import { Code2, GitCommitHorizontal, Hammer, Rocket, Globe2 } from 'lucide-react';

export const pipelineStages = [
  {
    id: 'write',
    label: 'Write',
    title: 'Developer writes code',
    icon: Code2,
    command: 'npm run dev',
    description:
      'Features are built and previewed locally with the Vite dev server. Hot module replacement shows every change in the browser instantly.',
  },
  {
    id: 'commit',
    label: 'Commit',
    title: 'Git commit',
    icon: GitCommitHorizontal,
    command: 'git commit -m "feat: hero cloud"',
    description:
      'Git records a snapshot of the project with a unique SHA. Each commit is a precise, reversible point in the history of the site.',
  },
  {
    id: 'repo',
    label: 'Push',
    title: 'GitHub repository',
    icon: Github,
    command: 'git push origin main',
    description:
      'Pushing to the main branch on GitHub is the trigger. The repository is the single source of truth that every deployment is built from.',
  },
  {
    id: 'build',
    label: 'Build',
    title: 'Automated build',
    icon: Hammer,
    command: 'npm ci && npm run build',
    description:
      'A GitHub Actions runner installs exact dependency versions and Vite produces an optimized, hashed bundle in the dist folder.',
  },
  {
    id: 'deploy',
    label: 'Deploy',
    title: 'Deployment',
    icon: Rocket,
    command: 'Azure/static-web-apps-deploy@v1',
    description:
      'The official Azure action uploads dist to Azure Static Web Apps using a deployment token stored as an encrypted repository secret.',
  },
  {
    id: 'live',
    label: 'Live',
    title: 'Application goes live',
    icon: Globe2,
    command: 'https://<app>.azurestaticapps.net',
    description:
      'The new version is served over HTTPS from Azure’s globally distributed static content network, typically within a couple of minutes of the push.',
  },
];
