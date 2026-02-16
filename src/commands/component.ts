import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'path';
import { loadConfig } from '../utils/config.js';

interface ComponentOptions {
  variants?: boolean;
  ui?: boolean;
  page?: boolean;
  dir?: string;
}

export async function generateComponent(name: string, options: ComponentOptions): Promise<void> {
  const config = await loadConfig();
  
  // Determine output path
  let outputDir: string;
  if (options.dir) {
    outputDir = options.dir;
  } else if (options.page) {
    outputDir = config.pagePath || 'src/pages';
  } else if (options.ui) {
    outputDir = config.uiPath || 'src/components/ui';
  } else {
    outputDir = config.componentPath || 'src/components';
  }

  const componentName = toPascalCase(name);
  const fileName = options.ui ? toKebabCase(name) : componentName;
  const filePath = path.join(outputDir, `${fileName}.tsx`);

  // Check if file exists
  if (await fs.pathExists(filePath)) {
    console.error(chalk.red(`Error: Component "${filePath}" already exists.`));
    process.exit(1);
  }

  // Generate component
  let content: string;
  if (options.variants) {
    content = generateVariantComponent(componentName);
  } else if (options.page) {
    content = generatePageComponent(componentName);
  } else {
    content = generateBasicComponent(componentName);
  }

  // Ensure directory exists
  await fs.ensureDir(outputDir);
  await fs.writeFile(filePath, content);

  console.log(chalk.green(`✨ Created ${chalk.cyan(filePath)}`));

  // Show export hint for UI components
  if (options.ui) {
    console.log(chalk.dim(`\nDon't forget to export from src/components/ui/index.ts:`));
    console.log(chalk.cyan(`export { ${componentName} } from './${fileName}';`));
  }
}

function generateBasicComponent(name: string): string {
  return `import { cn } from '@/utils/cn';

export interface ${name}Props {
  className?: string;
  children?: React.ReactNode;
}

export function ${name}({ className, children }: ${name}Props) {
  return (
    <div className={cn('', className)}>
      {children}
    </div>
  );
}
`;
}

function generateVariantComponent(name: string): string {
  return `import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const ${toCamelCase(name)}Variants = cva(
  // Base styles
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        outline: 'border border-input bg-background hover:bg-accent',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 px-3',
        lg: 'h-11 px-8',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ${name}Props
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof ${toCamelCase(name)}Variants> {}

const ${name} = React.forwardRef<HTMLDivElement, ${name}Props>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <div
        className={cn(${toCamelCase(name)}Variants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
${name}.displayName = '${name}';

export { ${name}, ${toCamelCase(name)}Variants };
`;
}

function generatePageComponent(name: string): string {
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

function toPascalCase(str: string): string {
  return str
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^(.)/, (c) => c.toUpperCase());
}

function toCamelCase(str: string): string {
  const pascal = toPascalCase(str);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function toKebabCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase();
}
