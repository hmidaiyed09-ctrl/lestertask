#!/bin/bash

# Firebase Deployment Script for LesterTask Online
# This script helps deploy the application to Firebase services

set -e

echo "🚀 Starting Firebase deployment for LesterTask Online..."

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI is not installed. Installing..."
    npm install -g firebase-tools
fi

# Check if user is logged in
echo "🔍 Checking Firebase authentication..."
if ! firebase projects:list &> /dev/null; then
    echo "🔐 Please login to Firebase..."
    firebase login
fi

# Build the Next.js application
echo "📦 Building Next.js application..."
npm run build

# Export static files (for Firebase Hosting)
echo "📤 Exporting static files..."
npm run export

# Deploy Firestore rules and indexes
echo "📋 Deploying Firestore rules and indexes..."
firebase deploy --only firestore:rules,firestore:indexes

# Deploy Storage rules
echo "🗃️  Deploying Storage rules..."
firebase deploy --only storage

# Deploy Hosting
echo "🌐 Deploying to Firebase Hosting..."
firebase deploy --only hosting

echo "✅ Firebase deployment completed successfully!"
echo "🎉 Your LesterTask Online application is now live!"
echo ""
echo "📋 Next steps:"
echo "1. Configure your Firebase project settings"
echo "2. Set up environment variables in Firebase console"
echo "3. Test all authentication features"
echo "4. Verify database connectivity"
echo ""
echo "🔗 Your application URL will be shown above"
