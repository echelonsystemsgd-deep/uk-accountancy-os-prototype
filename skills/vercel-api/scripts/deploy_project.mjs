#!/usr/bin/env node
/**
 * CLI script to inspect and poll Vercel deployments.
 * Usage: node deploy_project.mjs <deploymentIdOrUrl>
 */

import { VercelClient } from './vercel_client.mjs';

async function main() {
  const deploymentTarget = process.argv[2];
  if (!deploymentTarget) {
    console.error('Usage: node deploy_project.mjs <deploymentIdOrUrl>');
    process.exit(1);
  }

  const client = new VercelClient();
  console.log(`📡 Inspecting deployment: ${deploymentTarget}`);

  try {
    const deployment = await client.getDeployment(deploymentTarget);
    console.log(`\nDeployment Details:`);
    console.log(`  ID:           ${deployment.id}`);
    console.log(`  Name:         ${deployment.name}`);
    console.log(`  State:        ${deployment.readyState}`);
    console.log(`  Target:       ${deployment.target || 'preview'}`);
    console.log(`  URL:          https://${deployment.url}`);
    if (deployment.inspectorUrl) {
      console.log(`  Build Logs:   ${deployment.inspectorUrl}`);
    }

    if (deployment.readyState === 'BUILDING' || deployment.readyState === 'INITIALIZING') {
      console.log('\n⏳ Deployment is in progress. Polling for resolution (max 5 minutes)...');
      let status = deployment.readyState;
      while (status === 'BUILDING' || status === 'INITIALIZING') {
        await new Promise((r) => setTimeout(r, 4000));
        const check = await client.getDeployment(deployment.id);
        status = check.readyState;
        process.stdout.write(`  [${new Date().toLocaleTimeString()}] Status: ${status}\n`);
        if (status === 'READY') {
          console.log(`\n🚀 Deployment succeeded! Live at https://${check.url}`);
          return;
        }
        if (status === 'ERROR' || status === 'CANCELED') {
          console.error(`\n❌ Deployment finished with state: ${status}`);
          process.exit(1);
        }
      }
    }
  } catch (err) {
    console.error(`❌ Error inspecting deployment: ${err.message}`);
    process.exit(1);
  }
}

main();
