# Run after: Supabase secrets saved + `npx supabase login` completed in browser
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

Write-Host "Linking project..."
npx supabase link --project-ref dmjipukyyobvtyuwxowx

$functions = @(
  "member-auth",
  "create-razorpay-order",
  "verify-razorpay-payment",
  "get-payment-receipt",
  "submit-welcome-kit-claim",
  "update-welcome-kit-claim"
)

foreach ($fn in $functions) {
  Write-Host "Deploying $fn..."
  npx supabase functions deploy $fn
}

Write-Host ""
Write-Host "Done. Test: npm run web -> Profile -> Unlock membership -> Pay"
