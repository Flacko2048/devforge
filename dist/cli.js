#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { createProject } from './commands/create.js';
import { generateComponent } from './commands/component.js';
import { generatePage } from './commands/page.js';
import { generateSupabaseTypes } from './commands/supabase-types.js';
import { initProject } from './commands/init.js';
const program = new Command();
program
    .name('devforge')
    .description('CLI toolkit for React + TypeScript + Tailwind + Supabase development')
    .version('1.0.0');
program
    .command('create <name>')
    .description('Create a new project with the full stack')
    .option('--no-supabase', 'Skip Supabase setup')
    .option('--minimal', 'Minimal component set')
    .option('--pnpm', 'Use pnpm instead of npm')
    .action(createProject);
program
    .command('component <name>')
    .alias('c')
    .description('Generate a React component')
    .option('--variants', 'Include CVA variants')
    .option('--ui', 'Place in ui/ folder')
    .option('--page', 'Create as page component')
    .option('--dir <path>', 'Custom output directory')
    .action(generateComponent);
program
    .command('page <name>')
    .alias('p')
    .description('Generate a page component')
    .option('--layout', 'Include layout wrapper')
    .option('--loader', 'Include data loader pattern')
    .action(generatePage);
program
    .command('supabase-types')
    .alias('st')
    .description('Generate TypeScript types from Supabase schema')
    .option('--url <url>', 'Supabase project URL')
    .option('--key <key>', 'Supabase anon key')
    .option('--output <path>', 'Output file path', 'src/types/supabase.ts')
    .action(generateSupabaseTypes);
program
    .command('init')
    .description('Initialize DevForge in an existing project')
    .option('--force', 'Overwrite existing files')
    .action(initProject);
program
    .command('list')
    .alias('ls')
    .description('List available generators and templates')
    .action(() => {
    console.log(chalk.bold('\n📦 Available Commands:\n'));
    console.log(chalk.cyan('  create <name>') + '     Create new project');
    console.log(chalk.cyan('  component <name>') + '  Generate component');
    console.log(chalk.cyan('  page <name>') + '       Generate page');
    console.log(chalk.cyan('  supabase-types') + '    Generate Supabase types');
    console.log(chalk.cyan('  init') + '              Initialize in existing project');
    console.log('\n' + chalk.dim('Use --help with any command for more options.'));
});
program.parse();
