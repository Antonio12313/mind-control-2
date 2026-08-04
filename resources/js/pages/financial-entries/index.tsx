import { Head, Link, router } from '@inertiajs/react';
import { AlertTriangle, Plus, TrendingUp, Wallet } from 'lucide-react';
import FinancialEntryController from '@/actions/App/Http/Controllers/FinancialEntryController';
import Heading from '@/components/heading';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    create,
    index as financialEntriesIndex,
} from '@/routes/financial-entries';
import type {
    FinancialCategory,
    FinancialEntry,
    FinancialEntryStatus,
    FinancialEntryType,
    FinancialKpis,
    Paginated,
    PaymentMethod,
} from '@/types/clinic';

const TYPE_LABELS: Record<FinancialEntryType, string> = {
    income: 'Receita',
    expense: 'Despesa',
};

const CATEGORY_LABELS: Record<FinancialCategory, string> = {
    consultation_fee: 'Consulta',
    rent: 'Aluguel do consultório',
    clinical_supervision: 'Supervisão clínica',
    professional_board: 'Anuidade de conselho profissional',
    materials: 'Materiais',
    other: 'Outro',
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
    cash: 'Dinheiro',
    pix: 'Pix',
    card: 'Cartão',
    bank_transfer: 'Transferência',
    boleto: 'Boleto',
    other: 'Outro',
};

const STATUS_LABELS: Record<FinancialEntryStatus, string> = {
    paid: 'Pago',
    pending: 'Pendente',
    cancelled: 'Cancelado',
};

const STATUS_VARIANTS: Record<
    FinancialEntryStatus,
    'default' | 'secondary' | 'destructive' | 'outline'
> = {
    paid: 'default',
    pending: 'secondary',
    cancelled: 'destructive',
};

function formatCurrency(value: string): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(Number(value));
}

type Filters = {
    type?: FinancialEntryType | null;
    category?: FinancialCategory | null;
    payment_method?: PaymentMethod | null;
    status?: FinancialEntryStatus | null;
};

function updateFilter<K extends keyof Filters>(
    current: Filters,
    key: K,
    value: string,
) {
    const next: Filters = { ...current };

    if (value === 'all') {
        delete next[key];
    } else {
        next[key] = value as Filters[K];
    }

    router.get(
        financialEntriesIndex().url,
        { filter: next },
        { preserveState: true, replace: true },
    );
}

export default function FinancialEntriesIndex({
    entries,
    kpis,
    filters,
}: {
    entries: Paginated<FinancialEntry>;
    kpis: FinancialKpis;
    filters: Filters;
}) {
    const balance = Number(kpis.monthlyBalance);

    return (
        <>
            <Head title="Financeiro" />

            <div className="space-y-6 p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Heading
                        title="Financeiro"
                        description="Receitas e despesas do consultório"
                    />

                    <Button asChild>
                        <Link href={create()}>
                            <Plus />
                            Novo lançamento
                        </Link>
                    </Button>
                </div>

                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    <div className="flex items-center gap-4 rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                        <Wallet className="size-8 text-primary" />
                        <div>
                            <p
                                className={
                                    balance < 0
                                        ? 'text-2xl font-semibold text-destructive'
                                        : 'text-2xl font-semibold'
                                }
                            >
                                {formatCurrency(kpis.monthlyBalance)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Saldo do mês
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                        <TrendingUp className="size-8 text-primary" />
                        <div>
                            <p className="text-2xl font-semibold">
                                {formatCurrency(kpis.totalReceivable)}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Total a receber
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 rounded-xl border border-sidebar-border/70 p-4 dark:border-sidebar-border">
                        <AlertTriangle className="size-8 text-primary" />
                        <div>
                            <p className="text-2xl font-semibold">
                                {kpis.defaultRate.toLocaleString('pt-BR')}%
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Taxa de inadimplência
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Select
                        value={filters.type ?? 'all'}
                        onValueChange={(value) =>
                            updateFilter(filters, 'type', value)
                        }
                    >
                        <SelectTrigger className="w-44">
                            <SelectValue placeholder="Tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos os tipos</SelectItem>
                            {Object.entries(TYPE_LABELS).map(
                                ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.category ?? 'all'}
                        onValueChange={(value) =>
                            updateFilter(filters, 'category', value)
                        }
                    >
                        <SelectTrigger className="w-56">
                            <SelectValue placeholder="Categoria" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                Todas as categorias
                            </SelectItem>
                            {Object.entries(CATEGORY_LABELS).map(
                                ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.payment_method ?? 'all'}
                        onValueChange={(value) =>
                            updateFilter(filters, 'payment_method', value)
                        }
                    >
                        <SelectTrigger className="w-48">
                            <SelectValue placeholder="Forma de pagamento" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todas as formas</SelectItem>
                            {Object.entries(PAYMENT_METHOD_LABELS).map(
                                ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>

                    <Select
                        value={filters.status ?? 'all'}
                        onValueChange={(value) =>
                            updateFilter(filters, 'status', value)
                        }
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos</SelectItem>
                            {Object.entries(STATUS_LABELS).map(
                                ([value, label]) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ),
                            )}
                        </SelectContent>
                    </Select>
                </div>

                <div className="overflow-x-auto rounded-xl border border-sidebar-border/70 dark:border-sidebar-border">
                    <table className="w-full min-w-[720px] text-sm">
                        <thead className="bg-muted/50 text-left text-muted-foreground">
                            <tr>
                                <th className="px-4 py-3 font-medium">
                                    Descrição
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Categoria
                                </th>
                                <th className="px-4 py-3 font-medium">
                                    Vencimento
                                </th>
                                <th className="px-4 py-3 font-medium">Valor</th>
                                <th className="px-4 py-3 font-medium">
                                    Status
                                </th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {entries.data.map((entry) => (
                                <tr key={entry.id}>
                                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                                        {entry.description}
                                        {entry.patient && (
                                            <span className="block text-xs font-normal text-muted-foreground">
                                                {entry.patient.name}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                        {CATEGORY_LABELS[entry.category]}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                        {entry.due_date
                                            ? new Date(
                                                  `${entry.due_date}T00:00:00`,
                                              ).toLocaleDateString('pt-BR')
                                            : '—'}
                                    </td>
                                    <td
                                        className={
                                            entry.type === 'expense'
                                                ? 'px-4 py-3 whitespace-nowrap text-destructive'
                                                : 'px-4 py-3 whitespace-nowrap text-foreground'
                                        }
                                    >
                                        {entry.type === 'expense' ? '-' : '+'}{' '}
                                        {formatCurrency(entry.amount)}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <Badge
                                            variant={
                                                STATUS_VARIANTS[entry.status]
                                            }
                                        >
                                            {STATUS_LABELS[entry.status]}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="sm"
                                            >
                                                <Link
                                                    href={
                                                        FinancialEntryController.edit(
                                                            entry.id,
                                                        ).url
                                                    }
                                                >
                                                    Editar
                                                </Link>
                                            </Button>

                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-destructive hover:text-destructive"
                                                    >
                                                        Excluir
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogTitle>
                                                        Excluir lançamento?
                                                    </DialogTitle>
                                                    <DialogDescription>
                                                        Esta ação não pode ser
                                                        desfeita.
                                                    </DialogDescription>
                                                    <DialogFooter className="gap-2">
                                                        <DialogClose asChild>
                                                            <Button variant="secondary">
                                                                Cancelar
                                                            </Button>
                                                        </DialogClose>
                                                        <Button
                                                            variant="destructive"
                                                            onClick={() =>
                                                                router.delete(
                                                                    FinancialEntryController.destroy(
                                                                        entry.id,
                                                                    ).url,
                                                                )
                                                            }
                                                        >
                                                            Excluir
                                                        </Button>
                                                    </DialogFooter>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {entries.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-muted-foreground"
                                    >
                                        Nenhum lançamento encontrado.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={entries} />
            </div>
        </>
    );
}

FinancialEntriesIndex.layout = {
    breadcrumbs: [
        {
            title: 'Financeiro',
            href: financialEntriesIndex(),
        },
    ],
};
