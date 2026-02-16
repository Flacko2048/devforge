import fs from 'fs-extra';
import path from 'path';
const CONFIG_FILES = ['devforge.config.js', 'devforge.config.cjs', 'devforge.config.mjs'];
export async function loadConfig() {
    const cwd = process.cwd();
    for (const configFile of CONFIG_FILES) {
        const configPath = path.join(cwd, configFile);
        if (await fs.pathExists(configPath)) {
            try {
                // Dynamic import for ESM/CJS compatibility
                const config = await import(configPath);
                return config.default || config;
            }
            catch (error) {
                console.warn(`Warning: Could not load ${configFile}:`, error);
            }
        }
    }
    // Return defaults
    return {
        componentPath: 'src/components',
        pagePath: 'src/pages',
        uiPath: 'src/components/ui',
        includeVariants: true,
    };
}
export async function hasConfig() {
    const cwd = process.cwd();
    for (const configFile of CONFIG_FILES) {
        if (await fs.pathExists(path.join(cwd, configFile))) {
            return true;
        }
    }
    return false;
}
