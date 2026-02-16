interface ComponentOptions {
    variants?: boolean;
    ui?: boolean;
    page?: boolean;
    dir?: string;
}
export declare function generateComponent(name: string, options: ComponentOptions): Promise<void>;
export {};
