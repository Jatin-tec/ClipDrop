#!/bin/bash

# ClipDrop Local Development Server Script
# This script starts a local server for testing ClipDrop

echo "🚀 Starting ClipDrop Development Server..."
echo "📁 Current directory: $(pwd)"

# Check if we're in the right directory
if [ ! -f "index.html" ]; then
    echo "❌ Error: index.html not found. Please run this script from the clipdrop directory."
    exit 1
fi

# Function to start server with Python
start_python_server() {
    if command -v python3 &> /dev/null; then
        echo "🐍 Starting server with Python 3..."
        python3 -m http.server 8000
    elif command -v python &> /dev/null; then
        echo "🐍 Starting server with Python..."
        python -m SimpleHTTPServer 8000
    else
        return 1
    fi
}

# Function to start server with Node.js
start_node_server() {
    if command -v npx &> /dev/null; then
        echo "📦 Starting server with Node.js..."
        npx serve . -p 8000
    else
        return 1
    fi
}

# Function to start server with PHP
start_php_server() {
    if command -v php &> /dev/null; then
        echo "🐘 Starting server with PHP..."
        php -S localhost:8000
    else
        return 1
    fi
}

# Try to start a server
echo "🔍 Looking for available web servers..."

if start_python_server; then
    :
elif start_node_server; then
    :
elif start_php_server; then
    :
else
    echo "❌ No suitable web server found!"
    echo "Please install one of the following:"
    echo "   • Python 3: brew install python"
    echo "   • Node.js: brew install node"
    echo "   • PHP: brew install php"
    echo ""
    echo "Or use VS Code Live Server extension:"
    echo "   1. Install 'Live Server' extension in VS Code"
    echo "   2. Right-click index.html → 'Open with Live Server'"
    exit 1
fi

echo ""
echo "🌐 ClipDrop is now running at: http://localhost:8000"
echo "📱 To test P2P functionality:"
echo "   1. Open http://localhost:8000 on this device"
echo "   2. Open the same URL on another device on the same network"
echo "   3. Scan the QR code from one device with the other"
echo ""
echo "Press Ctrl+C to stop the server"
