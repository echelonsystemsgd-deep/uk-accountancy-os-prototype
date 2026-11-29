#!/usr/bin/env node
/**
 * CLI script to verify Intuit Webhook HMAC-SHA256 signatures.
 * Usage: node verify_webhook.mjs <raw_payload_file> <signature_header> <verifier_token>
 */

import fs from 'fs';
import crypto from 'crypto';

function verifySignature(payload, signature, verifierToken) {
  const hmac = crypto.createHmac('sha256', verifierToken);
  hmac.update(payload);
  const calculated = hmac.digest('base64');
  return crypto.timingSafeEqual(Buffer.from(calculated), Buffer.from(signature));
}

function main() {
  const [payloadFile, signature, verifierToken] = process.argv.slice(2);

  if (!payloadFile || !signature || !verifierToken) {
    console.error('Usage: node verify_webhook.mjs <raw_payload_file> <signature_header> <verifier_token>');
    process.exit(1);
  }

  const payload = fs.readFileSync(payloadFile, 'utf-8');
  const isValid = verifySignature(payload, signature, verifierToken);

  if (isValid) {
    console.log('✅ Webhook Signature is VALID. Authentic notification from Intuit.');
    process.exit(0);
  } else {
    console.error('❌ Webhook Signature is INVALID. Rejecting request.');
    process.exit(1);
  }
}

main();
