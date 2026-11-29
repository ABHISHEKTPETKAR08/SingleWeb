/**
 * Facts about the hosting setup used by this project. Static facts only –
 * anything that depends on a real deployment is read at runtime instead.
 */
export const hosting = {
  provider: 'Microsoft Azure',
  service: 'Azure Static Web Apps',
  plan: 'Free',
  source: 'GitHub',
  productionBranch: 'main',
  workflowPath: '.github/workflows/azure-static-web-apps.yml',
  buildConfig: { app_location: '/', api_location: '', output_location: 'dist' },
  repositoryUrl: 'https://github.com/ABHISHEKTPETKAR08/SingleWeb',
};

export const freePlanFacts = [
  { label: 'Hosting cost', value: '₹0 / $0' },
  { label: 'SSL certificate', value: 'Free, auto-managed' },
  { label: 'Custom domains', value: '2 per app' },
  { label: 'Bandwidth', value: '100 GB / month per subscription' },
  { label: 'App size', value: '250 MB max' },
  { label: 'PR preview environments', value: '3 per app' },
];
