@echo off
REM Firebase Deployment Script for LesterTask Online (Windows)
REM This script helps deploy the application to Firebase services

echo 🚀 Starting Firebase deployment for LesterTask Online...

REM Check if Firebase CLI is installed
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Firebase CLI is not installed. Installing...
    npm install -g firebase-tools
)

REM Check if user is logged in
echo 🔍 Checking Firebase authentication...
firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔐 Please login to Firebase...
    firebase login
)

REM Build the Next.js application
echo 📦 Building Next.js application...
call npm run build

REM Export static files (for Firebase Hosting)
echo 📤 Exporting static files...
call npm run export

REM Deploy Firestore rules and indexes
echo 📋 Deploying Firestore rules and indexes...
firebase deploy --only firestore:rules,firestore:indexes

REM Deploy Storage rules
echo 🗃️  Deploying Storage rules...
firebase deploy --only storage

REM Deploy Hosting
echo 🌐 Deploying to Firebase Hosting...
firebase deploy --only hosting

echo ✅ Firebase deployment completed successfully!
echo 🎉 Your LesterTask Online application is now live!
echo.
echo 📋 Next steps:
echo 1. Configure your Firebase project settings
echo 2. Set up environment variables in Firebase console
echo 3. Test all authentication features
echo 4. Verify database connectivity
echo.
echo 🔗 Your application URL will be shown above

pause
