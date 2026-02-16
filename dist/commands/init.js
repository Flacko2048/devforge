import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
export async function initProject(options) {
    const spinner = ora('Initializing DevForge...').start();
    try {
        // Create config file
        const configPath = 'devforge.config.js';
        if (!options.force && await fs.pathExists(configPath)) {
            spinner.warn('devforge.config.js already exists (use --force to overwrite)');
        }
        else {
            await fs.writeFile(configPath, getConfigTemplate());
            spinner.succeed('Created devforge.config.js');
        }
        // Create directories
        spinner.start('Creating directory structure...');
        const dirs = [
            'src/components/ui',
            'src/pages',
            'src/utils',
            'src/types',
            'src/services',
            'src/context',
        ];
        for (const dir of dirs) {
            await fs.ensureDir(dir);
        }
        spinner.succeed('Directory structure created');
        // Create utility files
        spinner.start('Creating utility files...');
        // cn utility
        const cnPath = 'src/utils/cn.ts';
        if (options.force || !await fs.pathExists(cnPath)) {
            await fs.writeFile(cnPath, getCnUtility());
        }
        // formatters utility
        const formattersPath = 'src/utils/formatters.ts';
        if (options.force || !await fs.pathExists(formattersPath)) {
            await fs.writeFile(formattersPath, getFormattersUtility());
        }
        // hooks utility
        const hooksPath = 'src/utils/hooks.ts';
        if (options.force || !await fs.pathExists(hooksPath)) {
            await fs.writeFile(hooksPath, getHooksUtility());
        }
        spinner.succeed('Utility files created');
        console.log(chalk.green('\n✨ DevForge initialized successfully!\n'));
        console.log(chalk.dim('Available commands:'));
        console.log(chalk.cyan('  devforge component <name>') + '  Generate a component');
        console.log(chalk.cyan('  devforge page <name>') + '       Generate a page');
        console.log(chalk.cyan('  devforge supabase-types') + '    Generate Supabase types');
        console.log();
    }
    catch (error) {
        spinner.fail('Initialization failed');
        console.error(chalk.red(error));
        process.exit(1);
    }
}
function getConfigTemplate() {
    return `/** @type {import('devforge').Config} */
module.exports = {
  // Component generation paths
  componentPath: 'src/components',
  pagePath: 'src/pages',
  uiPath: 'src/components/ui',
  
  // Default options
  includeVariants: true,
  
  // Supabase configuration (optional)
  // supabase: {
  //   url: process.env.VITE_SUPABASE_URL,
  //   key: process.env.VITE_SUPABASE_ANON_KEY,
  // },
};
`;
}
function getCnUtility() {
    return `import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes with clsx
 * Handles conflicts and deduplication
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;
}
function getFormattersUtility() {
    return `import { format, formatDistance, formatRelative, parseISO } from 'date-fns';

/**
 * Format a date string or Date object
 */
export function formatDate(date: string | Date, formatStr = 'PPP'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, formatStr);
}

/**
 * Format a date as relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistance(d, new Date(), { addSuffix: true });
}

/**
 * Format currency
 */
export function formatCurrency(
  amount: number,
  currency = 'USD',
  locale = 'en-US'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Format a number with thousand separators
 */
export function formatNumber(
  num: number,
  locale = 'en-US',
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(locale, options).format(num);
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Capitalize first letter
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert string to title case
 */
export function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .replace(/(?:^|\\s)\\w/g, (match) => match.toUpperCase());
}

/**
 * Slugify a string
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\\w\\s-]/g, '')
    .replace(/[\\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
`;
}
function getHooksUtility() {
    return `import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Debounce a value
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Toggle boolean state
 */
export function useToggle(initialValue = false): [boolean, () => void] {
  const [value, setValue] = useState(initialValue);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return [value, toggle];
}

/**
 * Track previous value
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
}

/**
 * Local storage state
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.warn(\`Error reading localStorage key "\${key}":
\`, error);
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.warn(\`Error setting localStorage key "\${key}":
\`, error);
    }
  };

  return [storedValue, setValue];
}

/**
 * Media query hook
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

/**
 * Window size hook
 */
export function useWindowSize() {
  const [size, setSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return size;
}

/**
 * Click outside hook
 */
export function useClickOutside(
  ref: React.RefObject<HTMLElement>,
  handler: () => void
) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler();
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
}

/**
 * Async state hook for data fetching
 */
export function useAsync<T>(
  asyncFunction: () => Promise<T>,
  immediate = true
): {
  execute: () => Promise<void>;
  data: T | null;
  loading: boolean;
  error: Error | null;
} {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await asyncFunction();
      setData(result);
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)));
    } finally {
      setLoading(false);
    }
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate]);

  return { execute, data, loading, error };
}
`;
}
