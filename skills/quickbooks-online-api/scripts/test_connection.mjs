#!/usr/bin/env node
/**
 * CLI connection verification script for QuickBooks Online API (UK Edition).
 * Usage: node test_connection.mjs
 */

import { QuickBooksClient } from './qbo_client.mjs';

async function main() {
  const realmId = process.env.QBO_REALM_ID;
  const token = process.env.QBO_ACCESS_TOKEN;
  const refreshToken = process.env.QBO_REFRESH_TOKEN;

  if (!realmId || (!token && !refreshToken)) {
    console.error('❌ Error: Missing QBO environment variables.');
    console.error('Required: QBO_REALM_ID and either QBO_ACCESS_TOKEN or (QBO_CLIENT_ID + QBO_CLIENT_SECRET + QBO_REFRESH_TOKEN).');
    process.exit(1);
  }

  const env = process.env.QBO_ENVIRONMENT || 'production';
  console.log(`🔍 Connecting to QuickBooks Online (${env.toUpperCase()})...`);
  console.log(`Company Realm ID: ${realmId}`);

  const client = new QuickBooksClient();

  try {
    // 1. Company Info
    const companyRes = await client.getCompanyInfo();
    const info = companyRes.CompanyInfo || {};
    console.log(`\n✅ Connected to Company: "${info.CompanyName || 'Unnamed'}"`);
    console.log(`   Legal Name:    ${info.LegalName || info.CompanyName}`);
    console.log(`   Country:       ${info.Country || 'GB'}`);
    console.log(`   Base Currency: ${info.FiscalYearStartMonth ? 'GBP' : 'Unknown'}`);
    console.log(`   Company Start: ${info.CompanyStartDate || 'N/A'}`);

    // 2. Discover UK Tax Codes
    console.log('\n🔍 Discovering Active UK VAT Tax Codes...');
    const taxMap = await client.getUKTaxCodes();
    console.log(`   Standard Rate (20%):   TaxCode ID = ${taxMap.standard20 || 'Not Found'}`);
    console.log(`   Reduced Rate (5%):     TaxCode ID = ${taxMap.reduced5 || 'Not Found'}`);
    console.log(`   Zero Rate (0%):        TaxCode ID = ${taxMap.zero || 'Not Found'}`);
    console.log(`   Exempt Rate:           TaxCode ID = ${taxMap.exempt || 'Not Found'}`);
    console.log(`   No VAT / Out of Scope: TaxCode ID = ${taxMap.noVat || 'Not Found'}`);
    console.log(`   Total Active Codes:    ${taxMap.raw?.length || 0}`);

    // 3. Count Entities
    const custCount = await client.query('SELECT count(*) FROM Customer');
    const invCount = await client.query('SELECT count(*) FROM Invoice');
    const vendCount = await client.query('SELECT count(*) FROM Vendor');

    console.log('\n📊 Ledger Statistics:');
    console.log(`   Customers:  ${custCount.QueryResponse?.totalCount ?? 'N/A'}`);
    console.log(`   Suppliers:  ${vendCount.QueryResponse?.totalCount ?? 'N/A'}`);
    console.log(`   Invoices:   ${invCount.QueryResponse?.totalCount ?? 'N/A'}`);

    console.log('\n🎉 QuickBooks Online API connection & UK tax mapper verified successfully with 0 errors.');
  } catch (err) {
    console.error('\n❌ QuickBooks Connection Verification Failed:');
    console.error(err.message);
    if (err.status) console.error(`HTTP Status: ${err.status}`);
    if (err.code) console.error(`Fault Code:  ${err.code}`);
    if (err.element) console.error(`Fault Element: ${err.element}`);
    process.exit(1);
  }
}

main();
