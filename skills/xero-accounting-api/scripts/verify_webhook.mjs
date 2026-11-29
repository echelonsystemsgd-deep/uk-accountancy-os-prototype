#!/usr/bin/env node
/**
 * CLI script to verify incoming Xero Webhook HMAC-SHA256 signatures.
 * Usage: node verify_webhook.mjs <raw_payload_file> <signature_header> <webhook_key>
 */

import fs from 'fs';
import crypto from 'crypto';

function verifyXeroSignature(rawPayload, signature, webhookKey) {
  const hmac = crypto.createHmac('sha256', webhookKey);
  hmac.update(rawPayload);
  const calculated = hmac.digest('base64');
  return crypto.timingSafeEqual(Buffer.from(calculated), Buffer.from(signature));
}

function main() {
  const [payloadFile, signature, webhookKey] = process.argv.slice(2);

  if (!payloadFile || !signature || !webhookKey) {
    console.error('Usage: node verify_webhook.mjs <raw_payload_file> <signature_header> <webhook_key>');
    process.exit(1);
  }

  const payload = fs.readFileSync(payloadFile, 'utf-8');
  const isValid = verifyXeroSignature(payload, signature, webhookKey);

  if (isValid) {
    console.log('✅ Xero Webhook Signature is VALID. Authentic notification from Xero.');
    process.exit(0);
  } else {
    console.error('❌ Xero Webhook Signature is INVALID. Rejecting request.');
    process.exit(1);
  }
}

main();
