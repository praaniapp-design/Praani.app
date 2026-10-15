# One-time Supabase setup (run after you add SUPABASE_ACCESS_TOKEN to .env)
# Get token: https://supabase.com/dashboard/account/tokens → Generate new token
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

# Load SUPABASE_ACCESS_TOKEN from .env if present
$envFile = Join-Path $PWD ".env"
if (Test-Path $envFile) {
  Get-Content $envFile | ForEach-Object {
    if ($_ -match '^\s*SUPABASE_ACCESS_TOKEN=(.+)$') {
      $env:SUPABASE_ACCESS_TOKEN = $matches[1].Trim()
    }
  }
}

if (-not $env:SUPABASE_ACCESS_TOKEN) {
  Write-Host "ERROR: Add this line to your .env file first:"
  Write-Host "SUPABASE_ACCESS_TOKEN=sbp_your_token_from_supabase_dashboard"
  Write-Host ""
  Write-Host "Create token at: https://supabase.com/dashboard/account/tokens"
  exit 1
}

$ref = "dmjipukyyobvtyuwxowx"
Write-Host "Linking project $ref..."
npx supabase link --project-ref $ref

Write-Host "Pushing database migrations..."
npx supabase db push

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
Write-Host "SUCCESS. Test: npm run web -> Profile -> Unlock membership -> Pay"
