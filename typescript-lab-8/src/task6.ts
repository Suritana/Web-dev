// Задача 6. Reduce.
export type Invoice = { id: string; amount: number; status: 'paid' | 'free' };

export function sumByStatus(invoices: readonly Invoice[]): { paid: number; free: number } {
  return invoices.reduce(
    (totals, invoice) => ({ ...totals, [invoice.status]: totals[invoice.status] + invoice.amount }),
    { paid: 0, free: 0 },
  );
}

const invoices: readonly Invoice[] = [
  { id: 'a1', amount: 100, status: 'paid' },
  { id: 'a2', amount: 50, status: 'free' },
  { id: 'a3', amount: 25.5, status: 'paid' },
  { id: 'a4', amount: 10, status: 'free' },
];

console.log(sumByStatus(invoices)); // { paid: 125.5, free: 60 }
console.log(sumByStatus([])); // { paid: 0, free: 0 }
