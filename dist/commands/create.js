import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { execa } from 'execa';
import { getProjectTemplates } from '../templates/project.js';
import { getUIComponents } from '../templates/ui-components.js';
export async function createProject(name, options) {
    const projectPath = path.resolve(process.cwd(), name);
    const pkgManager = options.pnpm ? 'pnpm' : 'npm';
    console.log(chalk.bold(`\n🔧 Creating ${chalk.cyan(name)}...\n`));
    // Check if directory exists
    if (await fs.pathExists(projectPath)) {
        console.error(chalk.red(`Error: Directory "${name}" already exists.`));
        process.exit(1);
    }
    const spinner = ora('Creating project structure...').start();
    try {
        // Create directory structure
        await fs.ensureDir(projectPath);
        const dirs = [
            'src/components/ui',
            'src/pages',
            'src/utils',
            'src/types',
            'src/services',
            'src/context',
            'src/styles',
            'public'
        ];
        if (options.supabase !== false) {
            dirs.push('supabase/functions');
        }
        for (const dir of dirs) {
            await fs.ensureDir(path.join(projectPath, dir));
        }
        spinner.succeed('Project structure created');
        // Generate templates
        spinner.start('Generating configuration files...');
        const templates = getProjectTemplates(name, options);
        for (const [filePath, content] of Object.entries(templates)) {
            await fs.writeFile(path.join(projectPath, filePath), content);
        }
        spinner.succeed('Configuration files generated');
        // Generate UI components
        if (!options.minimal) {
            spinner.start('Generating UI components...');
            const uiComponents = getUIComponents();
            for (const [filePath, content] of Object.entries(uiComponents)) {
                await fs.writeFile(path.join(projectPath, filePath), content);
            }
            spinner.succeed('UI components generated');
        }
        // Install dependencies
        spinner.start('Installing dependencies...');
        await execa(pkgManager, ['install'], { cwd: projectPath });
        spinner.succeed('Dependencies installed');
        // Initialize git
        spinner.start('Initializing git repository...');
        await execa('git', ['init'], { cwd: projectPath });
        await execa('git', ['add', '.'], { cwd: projectPath });
        await execa('git', ['commit', '-m', 'Initial commit from DevForge'], { cwd: projectPath });
        spinner.succeed('Git repository initialized');
        // Success message
        console.log(chalk.green(`\n✨ Project "${name}" created successfully!\n`));
        console.log(chalk.dim('Next steps:'));
        console.log(chalk.cyan(`  cd ${name}`));
        if (options.supabase !== false) {
            console.log(chalk.cyan('  # Add your Supabase credentials to .env'));
        }
        console.log(chalk.cyan(`  ${pkgManager} run dev`));
        console.log();
    }
    catch (error) {
        spinner.fail('Project creation failed');
        console.error(chalk.red(error));
        // Cleanup on failure
        await fs.remove(projectPath).catch(() => { });
        process.exit(1);
    }
}
