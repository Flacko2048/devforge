// DevForge - CLI toolkit for React + TypeScript + Tailwind + Supabase

export { createProject } from './commands/create.js';
export { generateComponent } from './commands/component.js';
export { generatePage } from './commands/page.js';
export { generateSupabaseTypes } from './commands/supabase-types.js';
export { initProject } from './commands/init.js';
export { loadConfig, type DevForgeConfig } from './utils/config.js';
export { getProjectTemplates } from './templates/project.js';
export { getUIComponents } from './templates/ui-components.js';

// Type definitions for config file
export interface Config {
  componentPath?: string;
  pagePath?: string;
  uiPath?: string;
  includeVariants?: boolean;
  supabase?: {
    url?: string;
    key?: string;
  };
}
