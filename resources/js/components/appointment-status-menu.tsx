import { router } from '@inertiajs/react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { Badge } from '@/components/ui/badge';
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
import type { AppointmentStatus } from '@/types/clinic';

type Props = {
    appointmentId: number;
    status: AppointmentStatus;
};

/**
 * Lets a status be changed on the spot — from the appointments list or the
 * day's agenda — without opening the full edit form.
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
            <DropdownMenuTrigger>
                <Badge
                    variant={STATUS_VARIANTS[status]}
                    className="cursor-pointer"
                >
                    {STATUS_LABELS[status]}
                </Badge>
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
