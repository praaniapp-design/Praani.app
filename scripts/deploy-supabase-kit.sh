#!/usr/bin/env bash
# Deploy kit billing edge functions to Supabase (run after migrations).
set -euo pipefail

FUNCTIONS=(
  member-auth
  create-razorpay-order
  verify-razorpay-payment
  razorpay-webhook
  submit-welcome-kit-claim
  update-welcome-kit-claim
  get-payment-receipt
  save-push-subscription
  send-web-push
  verify-org-email
)

for fn in "${FUNCTIONS[@]}"; do
  echo "Deploying $fn..."
  supabase functions deploy "$fn"
done

echo "Done. Set secrets: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, RECEIPT_MERCHANT_NAME, RECEIPT_MERCHANT_ADDRESS"
echo "See docs/deploy-razorpay-go-live.md"
