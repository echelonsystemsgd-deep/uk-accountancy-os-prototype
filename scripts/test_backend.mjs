import http from 'http';
import { spawn } from 'child_process';

const PORT = 3011;
const BASE_URL = `http://localhost:${PORT}`;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await response.json();
  return { status: response.status, data };
}

async function runTests() {
  console.log(`\n========================================`);
  console.log(` UK ACCOUNTANCY OS - BACKEND AUDIT SUITE`);
  console.log(`========================================\n`);

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // 1. Health API Check
    console.log(`\n--- Test Group 1: Health Diagnostic Endpoint ---`);
    const health = await request('/api/health');
    assert(health.status === 200, `GET /api/health returned 200 (Got ${health.status})`);
    assert(health.data.status === 'OPERATIONAL', `System status is OPERATIONAL`);
    assert(health.data.doubleEntryEngine.status === 'BALANCED', `Double Entry Engine reports BALANCED`);
    assert(Array.isArray(health.data.entitiesSupported), `Entities supported list returned`);

    // 2. Entities API Check
    console.log(`\n--- Test Group 2: Entities & Framework Registry ---`);
    const entities = await request('/api/entities');
    assert(entities.status === 200, `GET /api/entities returned 200 (Got ${entities.status})`);
    assert(entities.data.count === 2, `Registry contains both legal entities (Count: ${entities.data.count})`);
    assert(entities.data.supportedFrameworks.legacy_wealth.framework.includes('FRS 105'), `Legacy Wealth configured for FRS 105`);
    assert(entities.data.supportedFrameworks.mercian_automation.framework.includes('FRS 102'), `Mercian configured for FRS 102 Section 1A`);

    // 3. CT600 Tax Computation API Check
    console.log(`\n--- Test Group 3: CT600 UK Corporation Tax Engine ---`);
    // Test 3a: Small profits rate (19% on £40,000 profit)
    const ctSmall = await request('/api/tax/ct600', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'legacy_wealth',
        turnover: 60000,
        costOfSales: 0,
        operatingExpenses: 20000,
        allowableMortgageInterest: 0,
      }),
    });
    assert(ctSmall.status === 200, `CT600 Small Profits rate returned 200`);
    assert(ctSmall.data.computation.taxableProfit === 40000, `Taxable profit is £40,000`);
    assert(ctSmall.data.computation.corporationTaxDue === 7600, `19% Small Profits Tax Due = £7,600 (Got £${ctSmall.data.computation.corporationTaxDue})`);

    // Test 3b: SPV Mortgage Interest Deduction Check
    const ctSpv = await request('/api/tax/ct600', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'legacy_wealth',
        turnover: 75600,
        costOfSales: 0,
        operatingExpenses: 7500,
        allowableMortgageInterest: 40300,
      }),
    });
    assert(ctSpv.status === 200, `CT600 SPV interest deduction returned 200`);
    assert(
      ctSpv.data.computation.taxableProfit === 27800,
      `SPV profit (£75,600 - £7,500 - £40,300) = £27,800 (Got £${ctSpv.data.computation.taxableProfit})`
    );
    assert(
      ctSpv.data.computation.corporationTaxDue === 5282,
      `SPV 19% tax due on £27,800 = £5,282 (Got £${ctSpv.data.computation.corporationTaxDue})`
    );

    // Test 3c: Marginal Relief check (£100,000 profit between £50k and £250k)
    const ctMarginal = await request('/api/tax/ct600', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'mercian_automation',
        turnover: 150000,
        costOfSales: 20000,
        operatingExpenses: 30000,
      }),
    });
    assert(ctMarginal.status === 200, `CT600 Marginal Relief returned 200`);
    assert(ctMarginal.data.computation.taxableProfit === 100000, `Taxable profit is £100,000`);
    assert(
      ctMarginal.data.computation.marginalReliefApplied === 2250,
      `Marginal relief (3/200 * £150,000) = £2,250 (Got £${ctMarginal.data.computation.marginalReliefApplied})`
    );
    assert(
      ctMarginal.data.computation.corporationTaxDue === 22750,
      `CT600 tax due (£25,000 - £2,250) = £22,750 (Got £${ctMarginal.data.computation.corporationTaxDue})`
    );

    // 4. HMRC MTD VAT Return API Check
    console.log(`\n--- Test Group 4: HMRC MTD VAT Box 1-9 Engine ---`);
    // Mercian VAT return with sales and bills
    const vatRes = await request('/api/tax/vat', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'mercian_automation',
        invoices: [
          {
            id: 'inv_1',
            entityId: 'mercian_automation',
            invoiceNumber: 'INV-001',
            subtotal: 10000,
            totalTax: 2000,
            totalAmount: 12000,
            status: 'posted',
          },
        ],
        bills: [
          {
            id: 'bill_1',
            entityId: 'mercian_automation',
            billNumber: 'BILL-001',
            subtotal: 3000,
            totalTax: 600,
            totalAmount: 3600,
            status: 'posted',
          },
        ],
      }),
    });
    assert(vatRes.status === 200, `POST /api/tax/vat returned 200`);
    assert(vatRes.data.boxes.box1.amount === 2000, `Box 1 VAT Due on Sales = £2,000`);
    assert(vatRes.data.boxes.box4.amount === 600, `Box 4 VAT Reclaimed on Purchases = £600`);
    assert(vatRes.data.boxes.box5.amount === 1400, `Box 5 Net VAT Payable = £1,400 (Got £${vatRes.data.boxes.box5.amount})`);
    assert(vatRes.data.boxes.box6.amount === 10000, `Box 6 Total Sales ex VAT = £10,000`);
    assert(vatRes.data.boxes.box7.amount === 3000, `Box 7 Total Purchases ex VAT = £3,000`);

    // 5. Journal Balancing & Nominal Validation API Check
    console.log(`\n--- Test Group 5: Double-Entry Journal Validator ---`);
    // Test 5a: Imbalanced Journal should fail with HTTP 400
    const imbalancedRes = await request('/api/journal', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'legacy_wealth',
        date: '2026-11-29',
        narration: 'Imbalanced entry test',
        lines: [
          { accountCode: '2000', description: 'Bank Debit', debit: 500, credit: 0 },
          { accountCode: '4000', description: 'Rent Credit', debit: 0, credit: 400 },
        ],
      }),
    });
    assert(imbalancedRes.status === 400, `Imbalanced journal rejected with 400 (Got ${imbalancedRes.status})`);
    assert(imbalancedRes.data.imbalance === 100, `Imbalance reported correctly as £100`);

    // Test 5b: Balanced Journal with valid nominal accounts should return HTTP 201
    const balancedRes = await request('/api/journal', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'legacy_wealth',
        date: '2026-11-29',
        narration: 'November Rental Collection from Apartment 4B',
        lines: [
          { accountCode: '2000', description: 'Barclays Bank Current Account', debit: 1850, credit: 0 },
          { accountCode: '4000', description: 'Residential Rental Income', debit: 0, credit: 1850 },
        ],
      }),
    });
    assert(balancedRes.status === 201, `Balanced journal accepted with 201 Created (Got ${balancedRes.status})`);
    assert(balancedRes.data.journal.totalDebit === 1850, `Journal total debit is £1,850`);
    assert(balancedRes.data.journal.totalCredit === 1850, `Journal total credit is £1,850`);

    // 6. Section 24 Simulator API Check
    console.log(`\n--- Test Group 6: Section 24 vs SPV Forecaster Engine ---`);
    const s24Res = await request('/api/simulator/s24', {
      method: 'POST',
      body: JSON.stringify({
        portfolioValue: 1280000,
        annualRent: 75600,
        mortgageDebt: 775000,
        mortgageRate: 5.2,
        otherPersonalIncome: 65000,
        allowableExpenses: 7500,
      }),
    });
    assert(s24Res.status === 200, `POST /api/simulator/s24 returned 200`);
    assert(
      s24Res.data.personalOwnershipSection24.netTaxPayable > s24Res.data.spvCorporateOwnership.corporationTaxDue,
      `Personal S24 tax (£${s24Res.data.personalOwnershipSection24.netTaxPayable}) is higher than SPV Corporation Tax (£${s24Res.data.spvCorporateOwnership.corporationTaxDue})`
    );
    assert(
      s24Res.data.comparativeAnalysis.annualTaxSaving > 10000,
      `SPV Annual tax saving is > £10,000 (Got £${s24Res.data.comparativeAnalysis.annualTaxSaving})`
    );

    // 7. Automated AI Bank Feed Reconcile Engine Check
    console.log(`\n--- Test Group 7: Automated Bank Feed Reconciliation ---`);
    // Test 7a: Mortgage interest matching
    const recMortgage = await request('/api/reconcile', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'legacy_wealth',
        description: 'PARAGON BANK BTL MTG PAYMENT REF 99281',
        amount: -1250,
      }),
    });
    assert(recMortgage.status === 200, `Reconcile mortgage returned 200`);
    assert(recMortgage.data.suggestion.nominalCode === '7100', `Matched Paragon to Nominal 7100 (Mortgage Interest)`);

    // Test 7b: OpenAI API consumption matching
    const recAi = await request('/api/reconcile', {
      method: 'POST',
      body: JSON.stringify({
        entityId: 'mercian_automation',
        description: 'OPENAI *PLATFORM USAGE SAN FRANCISCO',
        amount: -450,
      }),
    });
    assert(recAi.status === 200, `Reconcile AI usage returned 200`);
    assert(recAi.data.suggestion.nominalCode === '7010', `Matched OpenAI to Nominal 7010 (AI Model Consumption)`);
    assert(recAi.data.suggestion.recommendedTaxType === 'INPUT2', `Assigned standard INPUT2 VAT reclaim`);

  } catch (err) {
    console.error(`\nTest suite execution failed:`, err);
    failed++;
  }

  console.log(`\n========================================`);
  console.log(` AUDIT SUMMARY: Passed: ${passed} | Failed: ${failed}`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

// Start server and run tests
const serverProcess = spawn('npx', ['next', 'start', '-p', String(PORT)], {
  shell: true,
  stdio: 'pipe',
});

let isStarted = false;
serverProcess.stdout.on('data', async (data) => {
  const str = data.toString();
  if (str.includes('Ready in') || str.includes('started server') || str.includes('http://localhost:3011')) {
    if (!isStarted) {
      isStarted = true;
      console.log(`Next.js test server ready on port ${PORT}. Starting test execution...`);
      await sleep(1000);
      try {
        await runTests();
      } finally {
        serverProcess.kill('SIGTERM');
        process.exit(0);
      }
    }
  }
});

serverProcess.stderr.on('data', (data) => {
  console.error(`[Server stderr]`, data.toString());
});

// Fallback timeout
setTimeout(async () => {
  if (!isStarted) {
    console.log(`Triggering test run after timeout fallback...`);
    try {
      await runTests();
    } catch (e) {
      console.error(e);
    } finally {
      serverProcess.kill('SIGTERM');
      process.exit(0);
    }
  }
}, 8000);
