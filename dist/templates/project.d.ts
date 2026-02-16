interface ProjectOptions {
    supabase?: boolean;
    minimal?: boolean;
}
export declare function getProjectTemplates(name: string, options: ProjectOptions): Record<string, string>;
export {};
