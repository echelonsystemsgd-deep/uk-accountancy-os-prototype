#!/usr/bin/env node
/**
 * CLI script to validate and post a double-entry general journal into QuickBooks.
 * Usage: node sync_journal.mjs <path_to_journal.json>
 */

import fs from 'fs';
import { QuickBooksClient } from './qbo_client.mjs';

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: node sync_journal.mjs <path_to_journal.json>');
    process.exit(1);
  }

  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }

  const payload = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  console.log(`📖 Loaded Journal Entry payload from: ${filePath}`);

  const client = new QuickBooksClient();

  try {
    console.log('⚖️  Validating double-entry balance (Debits == Credits)...');
    const result = await client.createJournalEntry(payload);
    const created = result.JournalEntry;
    console.log(`\n✅ Journal Entry Posted Successfully!`);
    console.log(`   Journal ID:   ${created.Id}`);
    console.log(`   SyncToken:    ${created.SyncToken}`);
    console.log(`   DocNumber:    ${created.DocNumber || 'Auto-generated'}`);
    console.log(`   TxnDate:      ${created.TxnDate}`);
    console.log(`   Total Amount: £${Number(created.TotalAmt || 0).toFixed(2)}`);
  } catch (err) {
    console.error('\n❌ Journal Entry Post Failed:');
    console.error(err.message);
    if (err.code) console.error(`Code: ${err.code}`);
    process.exit(1);
  }
}

main();
