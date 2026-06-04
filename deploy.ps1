################################################################################
# TaskFlow — Google Cloud Deployment Script
# Run this from the project root:
#   .\deploy.ps1
#
# Prerequisites:
#   1. Google Cloud CLI installed   (https://cloud.google.com/sdk/docs/install)
#   2. Firebase CLI installed       (npm install -g firebase-tools)
#   3. Docker Desktop running
#   4. You have run: gcloud auth login && firebase login
################################################################################

# ── CONFIGURATION — Edit these values ──────────────────────────────────────
$PROJECT_ID      = "YOUR_GCP_PROJECT_ID"        # e.g. taskflow-app-123456
$REGION          = "us-central1"
$SERVICE_NAME    = "taskflow-backend"
$SQL_INSTANCE    = "taskflow-db"
$DB_NAME         = "taskflow"
$DB_USER         = "taskflow_user"
$DB_PASSWORD     = "YOUR_DB_PASSWORD"            # Password you set in Step 5
$FRONTEND_DIR    = ".\frontend"
$BACKEND_DIR     = ".\backend"
# ────────────────────────────────────────────────────────────────────────────

$ErrorActionPreference = "Stop"

function Write-Step($msg) {
    Write-Host "`n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
    Write-Host "  $msg" -ForegroundColor Cyan
    Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
}

function Write-Success($msg) { Write-Host "  ✅ $msg" -ForegroundColor Green }
function Write-Info($msg)    { Write-Host "  ℹ️  $msg" -ForegroundColor Yellow }

# ── 1. Validate config ──────────────────────────────────────────────────────
Write-Step "Validating configuration"

if ($PROJECT_ID -eq "YOUR_GCP_PROJECT_ID") {
    Write-Host "  ❌ Please edit deploy.ps1 and set your PROJECT_ID first!" -ForegroundColor Red
    exit 1
}
if ($DB_PASSWORD -eq "YOUR_DB_PASSWORD") {
    Write-Host "  ❌ Please edit deploy.ps1 and set your DB_PASSWORD first!" -ForegroundColor Red
    exit 1
}

Write-Success "Config looks good. Project: $PROJECT_ID"

# ── 2. Set GCP project ─────────────────────────────────────────────────────
Write-Step "Setting active GCP project"
gcloud config set project $PROJECT_ID
Write-Success "Project set to: $PROJECT_ID"

# ── 3. Get Cloud SQL connection name ───────────────────────────────────────
Write-Step "Fetching Cloud SQL connection name"
$SQL_CONNECTION = gcloud sql instances describe $SQL_INSTANCE --format="value(connectionName)"
Write-Success "Cloud SQL connection: $SQL_CONNECTION"

# ── 4. Store secrets (skip if already exist) ───────────────────────────────
Write-Step "Creating Secret Manager secrets"

$existingSecrets = gcloud secrets list --format="value(name)" 2>$null
if ($existingSecrets -notcontains "SESSION_SECRET") {
    $sessionSecret = [System.Guid]::NewGuid().ToString("N") + [System.Guid]::NewGuid().ToString("N")
    $sessionSecret | gcloud secrets create SESSION_SECRET --data-file=-
    Write-Success "SESSION_SECRET created"
} else {
    Write-Info "SESSION_SECRET already exists — skipping"
}

# ── 5. Deploy backend to Cloud Run ─────────────────────────────────────────
Write-Step "Deploying backend to Cloud Run (this takes ~3 minutes)"

$DB_URL = "postgresql://${DB_USER}:${DB_PASSWORD}@/${DB_NAME}?host=/cloudsql/${SQL_CONNECTION}"

Push-Location $BACKEND_DIR
gcloud run deploy $SERVICE_NAME `
    --source . `
    --region $REGION `
    --platform managed `
    --allow-unauthenticated `
    --port 8080 `
    --add-cloudsql-instances $SQL_CONNECTION `
    --set-env-vars "PORT=8080,NODE_ENV=production,DATABASE_URL=$DB_URL" `
    --update-secrets "SESSION_SECRET=SESSION_SECRET:latest" `
    --memory 512Mi `
    --cpu 1 `
    --min-instances 0 `
    --max-instances 10
Pop-Location

# Get the deployed backend URL
$BACKEND_URL = gcloud run services describe $SERVICE_NAME --region $REGION --format="value(status.url)"
Write-Success "Backend deployed at: $BACKEND_URL"

# ── 6. Update backend FRONTEND_URL with Firebase URL (set after first deploy) ──
Write-Step "Updating backend FRONTEND_URL environment variable"

# Get Firebase project ID from .firebaserc
$firebaseRC = Get-Content "$FRONTEND_DIR\.firebaserc" | ConvertFrom-Json
$FIREBASE_PROJECT = $firebaseRC.projects.default

if ($FIREBASE_PROJECT -eq "YOUR_FIREBASE_PROJECT_ID") {
    Write-Info "Firebase project not configured yet — skipping FRONTEND_URL update"
    Write-Info "After running 'firebase init', re-run this script to set FRONTEND_URL"
} else {
    $FIREBASE_URL = "https://$FIREBASE_PROJECT.web.app"
    gcloud run services update $SERVICE_NAME `
        --region $REGION `
        --update-env-vars "FRONTEND_URL=$FIREBASE_URL"
    Write-Success "Backend FRONTEND_URL set to: $FIREBASE_URL"
}

# ── 7. Build and deploy frontend ───────────────────────────────────────────
Write-Step "Building React frontend"

Push-Location $FRONTEND_DIR
npm install
npm run build
Write-Success "Frontend built successfully"

Write-Step "Deploying frontend to Firebase Hosting"
firebase deploy --only hosting
Pop-Location

# ── 8. Done ────────────────────────────────────────────────────────────────
Write-Host "`n" 
Write-Host "  🎉🎉🎉  TaskFlow Deployed Successfully!  🎉🎉🎉" -ForegroundColor Green
Write-Host ""
Write-Host "  🌐 Frontend: " -NoNewline
Write-Host "https://$FIREBASE_PROJECT.web.app" -ForegroundColor Cyan
Write-Host "  🚀 Backend:  " -NoNewline
Write-Host "$BACKEND_URL" -ForegroundColor Cyan
Write-Host "  💾 Database: " -NoNewline
Write-Host "Cloud SQL → $SQL_CONNECTION" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Logs: gcloud run logs read --service=$SERVICE_NAME --region=$REGION" -ForegroundColor DarkGray
Write-Host ""
