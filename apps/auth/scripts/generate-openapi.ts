#!/usr/bin/env bun

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

async function generateOpenAPISpec() {
  console.log('📋 Generating OpenAPI specification...');

  try {
    // Fetch OpenAPI spec from running server
    const response = await fetch('http://localhost:3333/docs/json');
    
    if (!response.ok) {
      throw new Error(`Failed to fetch OpenAPI spec: ${response.status} ${response.statusText}`);
    }

    const openApiSpec = await response.json();
    
    // Ensure docs directory exists
    const docsDir = join(process.cwd(), 'docs');
    mkdirSync(docsDir, { recursive: true });
    
    // Write OpenAPI spec to file
    const specPath = join(docsDir, 'openapi.json');
    writeFileSync(specPath, JSON.stringify(openApiSpec, null, 2));
    
    console.log(`✅ OpenAPI specification generated: ${specPath}`);
    console.log(`📊 API Info:`);
    console.log(`   - Title: ${openApiSpec.info?.title || 'N/A'}`);
    console.log(`   - Version: ${openApiSpec.info?.version || 'N/A'}`);
    console.log(`   - Description: ${openApiSpec.info?.description || 'N/A'}`);
    console.log(`   - Endpoints: ${Object.keys(openApiSpec.paths || {}).length}`);
    console.log(`   - Components: ${Object.keys(openApiSpec.components?.schemas || {}).length} schemas`);
    
    return specPath;
  } catch (error) {
    console.error('❌ Failed to generate OpenAPI specification:', error);
    
    if (error.message.includes('fetch')) {
      console.log('\n💡 Make sure the server is running:');
      console.log('   bun run dev');
      console.log('   or');
      console.log('   nx run auth:dev');
    }
    
    throw error;
  }
}

// Run the script
generateOpenAPISpec().catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
