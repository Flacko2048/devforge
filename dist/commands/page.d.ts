interface PageOptions {
    layout?: boolean;
    loader?: boolean;
}
export declare function generatePage(name: string, options: PageOptions): Promise<void>;
export {};
