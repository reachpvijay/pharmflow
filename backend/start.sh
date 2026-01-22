#!/bin/bash

# PharmFlow Backend Startup Script for Railway
# This script runs migrations and starts the Node.js server

echo "🚀 Starting PharmFlow Backend..."

# Run database migrations
echo "📊 Running database migrations..."
npm run migrate

# Seed demo data (optional - comment out if you don't want demo data)
echo "🌱 Seeding demo data..."
npm run seed

# Start the server
echo "✅ Starting Node.js server..."
node server.js
