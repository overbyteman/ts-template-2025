#!/usr/bin/env bun

import { existsSync } from 'fs';
import { join } from 'path';
import { execSync } from 'child_process';

async function serveDocs() {
  console.log('🌐 Serving documentation...');

  try {
    const docsDir = join(process.cwd(), 'docs');
    const indexPath = join(docsDir, 'index.html');

    // Check if documentation exists
    if (!existsSync(indexPath)) {
      console.log('⚠️ Documentation not found. Building it first...');
      
      try {
        const { buildRedoc } = await import('./build-redoc.ts');
        await buildRedoc();
      } catch (error) {
        throw new Error('Failed to build documentation.');
      }
    }

    console.log(`📚 Serving documentation from: ${docsDir}`);
    console.log(`🌐 Documentation will be available at: http://localhost:8080`);
    console.log(`📋 Press Ctrl+C to stop the server`);

    // Start a simple HTTP server
    execSync('python -m http.server 8080', { 
      stdio: 'inherit',
      cwd: docsDir
    });

  } catch (error) {
    console.error('❌ Failed to serve documentation:', error);
    
    if (error.message.includes('python')) {
      console.log('\n💡 Python not found. You can also:');
      console.log('   - Open the file directly: file://' + join(process.cwd(), 'docs', 'index.html'));
      console.log('   - Use Node.js: npx http-server docs -p 8080');
      console.log('   - Use Bun: bun --bun serve docs -p 8080');
    }
    
    throw error;
  }
}

// Run the script
serveDocs().catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
