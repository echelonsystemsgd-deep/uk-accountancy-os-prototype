#!/usr/bin/env node
/**
 * CLI script to validate and post a double-entry Manual Journal into Xero.
 * Usage: node sync_manual_journal.mjs <path_to_journal.json>
 */

import fs from 'fs';
import { XeroClient } from './xero_client.mjs';

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Usage: node sync_manual_journal.mjs <path_to_journal.json>');
    process.exit(1);
  }

  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }

  const payload = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  console.log(`📖 Loaded Manual Journal payload from: ${filePath}`);

  const client = new XeroClient();

  try {
    console.log('⚖️  Validating double-entry balance (sum of LineAmounts == 0.00)...');
    const result = await client.createManualJournal(payload);
    const created = result.ManualJournals?.[0];
    console.log(`\n✅ Manual Journal Posted to Xero Successfully!`);
    console.log(`   Journal ID:  ${created.ManualJournalID}`);
    console.log(`   Narration:   ${created.Narration}`);
    console.log(`   Date:        ${created.DateString || created.Date}`);
    console.log(`   Status:      ${created.Status}`);
    console.log(`   Lines:       ${created.JournalLines?.length || 0}`);
  } catch (err) {
    console.error('\n❌ Manual Journal Post Failed:');
    console.error(err.message);
    process.exit(1);
  }
}

main();
