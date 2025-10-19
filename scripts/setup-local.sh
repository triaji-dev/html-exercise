#!/bin/bash

# HTML Practice Hub - Local Development Setup Script

echo "🚀 HTML Practice Hub - Local Development Setup"
echo "=============================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm version: $(npm --version)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Parse markdown files
echo ""
echo "📝 Processing question database..."
npm run prepare

if [ $? -ne 0 ]; then
    echo "❌ Failed to process questions"
    exit 1
fi

# Check if questionBank.json was created
if [ ! -f "public/questionBank.json" ]; then
    echo "❌ Question database not created"
    exit 1
fi

echo "✅ Question database created with $(jq length public/questionBank.json) questions"

# Copy environment file
if [ ! -f ".env.local" ]; then
    echo ""
    echo "🔧 Setting up local environment..."
    cp .env.development .env.local
    echo "✅ Local environment configured"
fi

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "📋 Available commands:"
echo "  npm run dev:local    - Start local development server"
echo "  npm run dev          - Start Vercel development server"
echo "  npm run prepare      - Reprocess question database"
echo ""
echo "🌐 To start testing:"
echo "  1. Run: npm run dev:local"
echo "  2. Open: http://localhost:3000"
echo "  3. Register a test account"
echo "  4. Take quizzes and test all features"
echo ""
echo "💡 The local server uses mock database (data is not persistent)"