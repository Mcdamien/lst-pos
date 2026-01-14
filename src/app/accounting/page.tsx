'use client'
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { getJournalEntries } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

interface JournalEntry {
  id: string;
  date: Date | string;
  description: string;
  debit: number | string;
  credit: number | string;
}

export default function AccountingPage() {
  const { data: entries, isLoading } = useQuery<JournalEntry[]>({
    queryKey: ['journalEntries'],
    queryFn: () => getJournalEntries(),
  });

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-3xl font-bold">Accounting - Journal Entries</h1>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Debit</TableHead>
              <TableHead>Credit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} className="text-center">Loading...</TableCell></TableRow>
            ) : entries?.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center">No journal entries found.</TableCell></TableRow>
            ) : entries?.map(entry => (
              <TableRow key={entry.id}>
                <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
                <TableCell>{entry.description}</TableCell>
                <TableCell className="text-green-600 font-medium">{formatCurrency(entry.debit)}</TableCell>
                <TableCell className="text-red-600 font-medium">{formatCurrency(entry.credit)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
