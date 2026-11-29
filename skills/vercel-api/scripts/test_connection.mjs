#!/usr/bin/env node
/**
 * CLI connection verification script for Vercel REST API.
 * Usage: node test_connection.mjs
 */

import { VercelClient } from './vercel_client.mjs';

async function main() {
  const token = process.env.VERCEL_TOKEN || process.env.VERCEL_API_TOKEN;
  if (!token) {
    console.error('❌ Error: VERCEL_TOKEN environment variable is missing.');
    console.error('Run: $env:VERCEL_TOKEN="your_token_here" (PowerShell) or export VERCEL_TOKEN="your_token_here" (Bash)');
    process.exit(1);
  }

  const teamId = process.env.VERCEL_TEAM_ID;
  console.log('🔍 Testing Vercel API authentication...');
  console.log(`Team Context: ${teamId ? teamId : 'None (Personal Account)'}`);

  const client = new VercelClient({ token, teamId });

  try {
    const userRes = await client.getUser();
    console.log(`✅ Authenticated as: ${userRes.user?.name || userRes.user?.username} (${userRes.user?.email})`);

    const teamsRes = await client.getTeams();
    const teams = teamsRes.teams || [];
    console.log(`🏢 Accessible Teams (${teams.length}):`);
    for (const t of teams) {
      const isCurrent = t.id === teamId || t.slug === teamId ? ' [ACTIVE CONTEXT]' : '';
      console.log(`   - ${t.name} (id: ${t.id}, slug: ${t.slug})${isCurrent}`);
    }

    const projectsRes = await client.listProjects({ limit: 5 });
    const projects = projectsRes.projects || [];
    console.log(`📦 Found ${projects.length} sample projects:`);
    for (const p of projects) {
      console.log(`   - ${p.name} (framework: ${p.framework || 'other'}, updated: ${new Date(p.updatedAt).toISOString()})`);
    }

    console.log('\n🎉 Vercel REST API connection is fully functional and verified.');
  } catch (err) {
    console.error('\n❌ Connection Failed:');
    console.error(err.message);
    if (err.status) console.error(`HTTP Status: ${err.status}`);
    if (err.code) console.error(`Error Code: ${err.code}`);
    process.exit(1);
  }
}

main();
