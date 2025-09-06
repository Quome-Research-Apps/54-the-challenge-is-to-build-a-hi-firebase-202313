import type { Transaction, Category } from "./types";

const potentialDateHeaders = ["date", "posted date"];
const potentialDescriptionHeaders = ["description", "payee", "memo"];
const potentialAmountHeaders = ["amount", "credit", "debit"];

// A more robust date parser
function parseDate(dateStr: string): Date | null {
  // Handles 'YYYY-MM-DD', 'MM/DD/YYYY', 'M/D/YYYY', etc.
  const isoAttempt = new Date(dateStr);
  if (!isNaN(isoAttempt.getTime())) {
    // Check if it's a valid date, then adjust for timezone
    const tzOffset = isoAttempt.getTimezoneOffset() * 60000;
    return new Date(isoAttempt.getTime() + tzOffset);
  }
  return null;
}

export function parseCsv(csvContent: string): Transaction[] {
  const lines = csvContent.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const header = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/"/g, ''));
  const rows = lines.slice(1);

  const dateIndex = header.findIndex(h => potentialDateHeaders.includes(h));
  const descriptionIndex = header.findIndex(h => potentialDescriptionHeaders.includes(h));
  
  const amountIndex = header.findIndex(h => h === 'amount');
  const creditIndex = header.findIndex(h => h === 'credit');
  const debitIndex = header.findIndex(h => h === 'debit');

  if (dateIndex === -1 || descriptionIndex === -1 || (amountIndex === -1 && (creditIndex === -1 || debitIndex === -1))) {
    console.error("Required columns (Date, Description, Amount) not found in header:", header);
    return [];
  }

  const transactions: Transaction[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/); // handle quotes
    if (row.length < header.length) continue;

    try {
      const date = parseDate(row[dateIndex].replace(/"/g, ''));
      if (!date) continue;
      
      const description = row[descriptionIndex].replace(/"/g, '').trim();

      let amount: number;
      if (amountIndex !== -1) {
        amount = parseFloat(row[amountIndex].replace(/[^0-9.-]/g, ''));
      } else {
        const credit = parseFloat(row[creditIndex]?.replace(/[^0-9.-]/g, '')) || 0;
        const debit = parseFloat(row[debitIndex]?.replace(/[^0-9.-]/g, '')) || 0;
        amount = credit - debit;
      }
      
      if (isNaN(amount)) continue;

      transactions.push({
        id: `tx_${Date.now()}_${i}`,
        date,
        description,
        amount,
        category: amount > 0 ? "Income" : "Other",
      });

    } catch (e) {
      console.warn(`Skipping invalid row ${i+1}:`, row, e);
    }
  }

  return transactions.sort((a,b) => b.date.getTime() - a.date.getTime());
}
