#!/usr/bin/env node
/**
 * CLI connection verification script for Xero Accounting API (UK Edition).
 * Usage: node test_connection.mjs
 */

import { XeroClient } from './xero_client.mjs';

async function main() {
  const token = process.env.XERO_ACCESS_TOKEN;
  const refreshToken = process.env.XERO_REFRESH_TOKEN;

  if (!token && !refreshToken) {
    console.error('❌ Error: Missing Xero credentials.');
    console.error('Required: XERO_ACCESS_TOKEN or (XERO_CLIENT_ID + XERO_CLIENT_SECRET + XERO_REFRESH_TOKEN).');
    process.exit(1);
  }

  console.log('🔍 Testing Xero Accounting API connection...');
  const client = new XeroClient();

  try {
    // 1. Discover Tenant ID
    const tenantId = await client.getTenantId();
    console.log(`✅ Connected to Xero Tenant ID: ${tenantId}`);

    // 2. Organisation Details
    const orgRes = await client.getOrganisation();
    const org = orgRes.Organisations?.[0] || {};
    console.log(`\n🏢 Organization Details:`);
    console.log(`   Legal Name:     ${org.LegalName || org.Name}`);
    console.log(`   Country:        ${org.CountryCode} (${org.CountryCode === 'GB' ? 'United Kingdom' : 'Other'})`);
    console.log(`   Base Currency:  ${org.BaseCurrency}`);
    console.log(`   Short Code:     ${org.ShortCode}`);
    console.log(`   Financial Year: Month ${org.FinancialYearEndMonth}, Day ${org.FinancialYearEndDay}`);

    // 3. Tax Rates Discovery
    console.log(`\n🔍 Discovering Active UK Tax Rates:`);
    const taxRes = await client.getTaxRates();
    const rates = taxRes.TaxRates || [];
    for (const r of rates) {
      if (['OUTPUT2', 'INPUT2', 'ZERORATEDOUTPUT', 'EXEMPTOUTPUT', 'NONE'].includes(r.TaxType)) {
        console.log(`   - ${r.TaxType.padEnd(16)}: ${r.Name} (${r.EffectiveRate}%)`);
      }
    }

    // 4. Counts
    const invoicesRes = await client.listInvoices({ page: 1 });
    const invoices = invoicesRes.Invoices || [];
    console.log(`\n📊 Recent Invoices Retrieved: ${invoices.length}`);

    console.log('\n🎉 Xero Accounting API (UK Edition) connection & tenant verified successfully with 0 errors.');
  } catch (err) {
    console.error('\n❌ Xero Connection Verification Failed:');
    console.error(err.message);
    if (err.status) console.error(`HTTP Status:   ${err.status}`);
    if (err.errorNumber) console.error(`Error Number:  ${err.errorNumber}`);
    process.exit(1);
  }
}

main();
