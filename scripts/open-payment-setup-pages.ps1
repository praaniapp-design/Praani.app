# Opens the 3 Supabase pages you need for payment setup (Windows)
Start-Process "https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/settings/functions"
Start-Sleep -Seconds 1
Start-Process "https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/settings/api"
Start-Sleep -Seconds 1
Start-Process "https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/sql/new"
Write-Host ""
Write-Host "Opened 3 browser tabs:"
Write-Host "  1. Edge Function SECRETS - paste from docs/SUPABASE-SECRETS-COPY-PASTE.txt"
Write-Host "  2. API keys - copy your sb_secret_... for SUPABASE_SERVICE_ROLE_KEY"
Write-Host "  3. SQL editor - run migration files from supabase/migrations/"
Write-Host ""
Write-Host "Then see docs/PAYMENT-SETUP-FOR-YOU.md for Netlify steps."
