import { router } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { badgeVariants } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    APPOINTMENT_STATUSES,
    STATUS_LABELS,
    STATUS_VARIANTS,
} from '@/lib/appointment-status';
import { cn } from '@/lib/utils';
import type { AppointmentStatus } from '@/types/clinic';

type Props = {
    appointmentId: number;
    status: AppointmentStatus;
};

/**
 * Lets a status be changed on the spot — from the appointments list or the
 * day's agenda — without opening the full edit form. Styled like a select
 * (badge + chevron + hover ring) so it reads as interactive, not a plain tag.
 */
export function AppointmentStatusMenu({ appointmentId, status }: Props) {
    function updateStatus(next: AppointmentStatus) {
        if (next === status) {
            return;
        }

        router.patch(
            AppointmentController.updateStatus(appointmentId).url,
            { status: next },
            { preserveScroll: true },
        );
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                title="Clique para alterar o status"
                className={cn(
                    badgeVariants({ variant: STATUS_VARIANTS[status] }),
                    'cursor-pointer gap-1 border border-transparent pr-1.5 ring-offset-background transition-shadow hover:ring-2 hover:ring-ring/50 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none data-[state=open]:ring-2 data-[state=open]:ring-ring/50',
                )}
            >
                {STATUS_LABELS[status]}
                <ChevronDown className="size-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
                {APPOINTMENT_STATUSES.map((item) => (
                    <DropdownMenuItem
                        key={item.value}
                        disabled={item.value === status}
                        onClick={() => updateStatus(item.value)}
                    >
                        {item.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
