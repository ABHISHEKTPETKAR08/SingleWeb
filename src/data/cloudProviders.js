/**
 * Facts about the hosting setup used by this project. Static facts only –
 * anything that depends on a real deployment is read at runtime instead.
 */
export const hosting = {
  provider: 'Microsoft Azure',
  service: 'Azure App Service',
  plan: 'Free (F1)',
  region: 'Central India',
  runtime: 'Node.js 22 LTS on Linux',
  source: 'GitHub',
  productionBranch: 'main',
  workflowPath: '.github/workflows/azure-app-service.yml',
  repositoryUrl: 'https://github.com/ABHISHEKTPETKAR08/SingleWeb',
};

export const freePlanFacts = [
  { label: 'Hosting cost', value: '₹0 / $0' },
  { label: 'Region', value: 'Central India' },
  { label: 'Compute', value: 'Shared, 60 CPU min / day' },
  { label: 'Memory / storage', value: '1 GB / 1 GB' },
  { label: 'TLS certificate', value: '*.azurewebsites.net, Microsoft-managed' },
  { label: 'Always On', value: 'Not available (cold starts)' },
  { label: 'Custom domains / slots', value: 'Not on F1' },
];
