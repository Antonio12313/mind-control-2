import type { PropsWithChildren } from 'react';

type Props = PropsWithChildren<{
    title: string;
    description?: string;
}>;

/**
 * Shared base layout for every form in the app: a label/description
 * column next to the fields, sections separated by hairline dividers,
 * the whole thing set apart from the page on its own panel (`FormSections`)
 * so it doesn't blend into the background. Keeps every form — patient,
 * appointment, financial entry — reading the same way.
 */
export function FormSection({ title, description, children }: Props) {
    return (
        <div className="grid grid-cols-1 gap-5 py-8 first:pt-0 last:pb-0 sm:grid-cols-3 sm:gap-8">
            <div className="sm:col-span-1">
                <h3 className="text-sm font-medium">{title}</h3>
                {description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:col-span-2 sm:grid-cols-2">
                {children}
            </div>
        </div>
    );
}

export function FormSections({ children }: PropsWithChildren) {
    return (
        <div className="rounded-xl border border-sidebar-border/70 bg-card p-6 sm:p-8 dark:border-sidebar-border">
            <div className="divide-y divide-border">{children}</div>
        </div>
    );
}

export function FormActions({ children }: PropsWithChildren) {
    return (
        <div className="flex justify-end gap-2 py-6 first:pt-0 last:pb-0">
            {children}
        </div>
    );
}
