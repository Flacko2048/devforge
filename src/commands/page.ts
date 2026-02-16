import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';
import { loadConfig } from '../utils/config.js';

interface PageOptions {
  layout?: boolean;
  loader?: boolean;
}

export async function generatePage(name: string, options: PageOptions): Promise<void> {
  const config = await loadConfig();
  const outputDir = config.pagePath || 'src/pages';
  
  const pageName = toPascalCase(name);
  const filePath = path.join(outputDir, `${pageName}.tsx`);

  if (await fs.pathExists(filePath)) {
    console.error(chalk.red(`Error: Page "${filePath}" already exists.`));
    process.exit(1);
  }

  let content: string;
  if (options.layout && options.loader) {
    content = generateLayoutLoaderPage(pageName);
  } else if (options.layout) {
    content = generateLayoutPage(pageName);
  } else if (options.loader) {
    content = generateLoaderPage(pageName);
  } else {
    content = generateBasicPage(pageName);
  }

  await fs.ensureDir(outputDir);
  await fs.writeFile(filePath, content);

  console.log(chalk.green(`✨ Created ${chalk.cyan(filePath)}`));
  console.log(chalk.dim(`\nDon't forget to add the route in App.tsx:`));
  console.log(chalk.cyan(`import ${pageName} from '@/pages/${pageName}';`));
  console.log(chalk.cyan(`<Route path="/${name.toLowerCase()}" element={<${pageName} />} />`));
}

function generateBasicPage(name: string): string {
  return `import { useEffect } from 'react';

export default function ${name}() {
  useEffect(() => {
    document.title = '${name}';
  }, []);

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">${name}</h1>
      <div>
        {/* Page content */}
      </div>
    </main>
  );
}
`;
}

function generateLayoutPage(name: string): string {
  return `import { useEffect } from 'react';

interface ${name}Props {
  children?: React.ReactNode;
}

function ${name}Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">${name}</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

export default function ${name}({ children }: ${name}Props) {
  useEffect(() => {
    document.title = '${name}';
  }, []);

  return (
    <${name}Layout>
      <div>
        {/* Page content */}
        {children}
      </div>
    </${name}Layout>
  );
}
`;
}

function generateLoaderPage(name: string): string {
  return `import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface ${name}Data {
  // Define your data type here
}

async function load${name}Data(): Promise<${name}Data | null> {
  try {
    // Add your data fetching logic here
    // const { data, error } = await supabase.from('table').select('*');
    return null;
  } catch (error) {
    console.error('Failed to load ${name} data:', error);
    return null;
  }
}

export default function ${name}() {
  const [data, setData] = useState<${name}Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = '${name}';
    
    load${name}Data()
      .then((result) => {
        if (result) {
          setData(result);
        } else {
          setError('Failed to load data');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }

  if (error) {
    return (
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">${name}</h1>
        <p className="text-destructive">{error}</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">${name}</h1>
      <div>
        {/* Render data here */}
        {JSON.stringify(data)}
      </div>
    </main>
  );
}
`;
}

function generateLayoutLoaderPage(name: string): string {
  return `import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface ${name}Data {
  // Define your data type here
}

async function load${name}Data(): Promise<${name}Data | null> {
  try {
    // Add your data fetching logic here
    return null;
  } catch (error) {
    console.error('Failed to load ${name} data:', error);
    return null;
  }
}

function ${name}Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold">${name}</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

export default function ${name}() {
  const [data, setData] = useState<${name}Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = '${name}';
    
    load${name}Data()
      .then((result) => {
        if (result) {
          setData(result);
        } else {
          setError('Failed to load data');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <${name}Layout>
        <Skeleton className="h-10 w-48 mb-6" />
        <Skeleton className="h-64 w-full" />
      </${name}Layout>
    );
  }

  if (error) {
    return (
      <${name}Layout>
        <p className="text-destructive">{error}</p>
      </${name}Layout>
    );
  }

  return (
    <${name}Layout>
      <div>
        {/* Render data here */}
        {JSON.stringify(data)}
      </div>
    </${name}Layout>
  );
}
`;
}

function toPascalCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^(.)/, (c) => c.toUpperCase());
}
