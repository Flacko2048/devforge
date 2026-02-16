export interface DevForgeConfig {
    componentPath?: string;
    pagePath?: string;
    uiPath?: string;
    includeVariants?: boolean;
    supabase?: {
        url?: string;
        key?: string;
    };
}
export declare function loadConfig(): Promise<DevForgeConfig>;
export declare function hasConfig(): Promise<boolean>;
