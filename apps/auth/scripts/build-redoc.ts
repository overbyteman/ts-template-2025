#!/usr/bin/env bun

import { existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';

async function buildRedoc() {
  console.log('📚 Building Redoc documentation...');

  try {
    const docsDir = join(process.cwd(), 'docs');
    const specPath = join(docsDir, 'openapi.json');
    const outputPath = join(docsDir, 'index.html');

    // Check if OpenAPI spec exists
    if (!existsSync(specPath)) {
      console.log('⚠️ OpenAPI specification not found. Generating it first...');
      
      // Try to generate the spec first
      try {
        const { generateOpenAPISpec } = await import('./generate-openapi.ts');
        await generateOpenAPISpec();
      } catch (error) {
        throw new Error('Failed to generate OpenAPI specification. Make sure the server is running.');
      }
    }

    // Read the OpenAPI spec to get info
    const openApiSpec = JSON.parse(readFileSync(specPath, 'utf-8'));
    
    console.log(`📋 Using OpenAPI spec: ${specPath}`);
    console.log(`📊 API Info:`);
    console.log(`   - Title: ${openApiSpec.info?.title || 'N/A'}`);
    console.log(`   - Version: ${openApiSpec.info?.version || 'N/A'}`);
    console.log(`   - Endpoints: ${Object.keys(openApiSpec.paths || {}).length}`);

    // Build Redoc documentation
    console.log('🔨 Building Redoc documentation...');
    
    const redocCommand = `npx redoc-cli bundle ${specPath} -o ${outputPath} --title "${openApiSpec.info?.title || 'API Documentation'}" --options.theme.colors.primary.main="#2563eb"`;
    
    execSync(redocCommand, { 
      stdio: 'inherit',
      cwd: process.cwd()
    });

    console.log(`✅ Redoc documentation built successfully: ${outputPath}`);
    console.log(`🌐 Open the documentation in your browser:`);
    console.log(`   file://${outputPath}`);
    console.log(`   or serve it with a local server:`);
    console.log(`   python -m http.server 8080 -d docs`);
    console.log(`   then visit: http://localhost:8080`);

  } catch (error) {
    console.error('❌ Failed to build Redoc documentation:', error);
    
    if (error.message.includes('redoc-cli')) {
      console.log('\n💡 Make sure redoc-cli is installed:');
      console.log('   bun add -d redoc-cli');
    }
    
    throw error;
  }
}

// Run the script
buildRedoc().catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
