#!/bin/bash

# Fix barcodescanner.gradle file to use implementation() instead of compile()
# This script should be run before building the Android project

BARCODESCANNER_GRADLE_FILE="node_modules/phonegap-plugin-barcodescanner/src/android/barcodescanner.gradle"

echo "Checking for barcodescanner.gradle file..."

if [ -f "$BARCODESCANNER_GRADLE_FILE" ]; then
    echo "Found barcodescanner.gradle file. Checking if fix is needed..."
    
    # Check if the file contains the deprecated compile() method
    if grep -q "compile(name:'barcodescanner-release-2.1.5', ext:'aar')" "$BARCODESCANNER_GRADLE_FILE"; then
        echo "Fixing deprecated compile() method..."
        
        # Create a backup of the original file
        cp "$BARCODESCANNER_GRADLE_FILE" "$BARCODESCANNER_GRADLE_FILE.backup"
        
        # Replace compile() with implementation()
        sed -i '' 's/compile(name:'\''barcodescanner-release-2.1.5'\'', ext:'\''aar'\'')/implementation(name:'\''barcodescanner-release-2.1.5'\'', ext:'\''aar'\'')/g' "$BARCODESCANNER_GRADLE_FILE"
        
        echo "✅ Fixed barcodescanner.gradle file"
        echo "   - Replaced compile() with implementation()"
        echo "   - Backup created at: $BARCODESCANNER_GRADLE_FILE.backup"
    else
        echo "✅ barcodescanner.gradle file is already fixed"
    fi
else
    echo "⚠️  barcodescanner.gradle file not found at: $BARCODESCANNER_GRADLE_FILE"
    echo "   This is normal if the phonegap-plugin-barcodescanner is not installed"
fi

echo "Barcodescanner fix script completed." 