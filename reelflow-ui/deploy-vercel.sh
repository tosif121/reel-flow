#!/bin/bash

# ReelFlow AI Frontend - Vercel Deployment Script
echo "🚀 Deploying ReelFlow AI Frontend to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

# Build the project
echo "🔨 Building Next.js project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please fix the errors and try again."
    exit 1
fi

echo "✅ Build successful!"

# Deploy to Vercel
echo "🚀 Deploying to Vercel..."
vercel --prod

echo ""
echo "🎉 Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Update NEXT_PUBLIC_API_URL with your actual Motia Cloud URL"
echo "2. Test the deployed frontend"
echo "3. Verify backend connection"
echo ""
echo "🔗 Your ReelFlow AI is now live!"