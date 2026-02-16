interface CreateOptions {
    supabase?: boolean;
    minimal?: boolean;
    pnpm?: boolean;
}
export declare function createProject(name: string, options: CreateOptions): Promise<void>;
export {};
