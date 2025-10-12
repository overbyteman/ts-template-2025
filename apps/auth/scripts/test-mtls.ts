#!/usr/bin/env bun

/**
 * 🔐 mTLS Test Script
 * 
 * Este script testa a funcionalidade mTLS do serviço de autenticação
 * usando os certificados gerados automaticamente.
 */

import { join } from 'path';

const CERTS_DIR = join(process.cwd(), 'certs');
const BASE_URL = 'https://localhost:3333';

interface TestResult {
  name: string;
  success: boolean;
  error?: string;
  response?: any;
}

async function testEndpoint(
  name: string,
  endpoint: string,
  useClientCert: boolean = true,
  useHttp2: boolean = true
): Promise<TestResult> {
  try {
    const certPath = join(CERTS_DIR, 'client-cert.pem');
    const keyPath = join(CERTS_DIR, 'client-key.pem');
    const caPath = join(CERTS_DIR, 'ca-cert.pem');
    
    const curlArgs = [
      'curl',
      '-k', // Ignore SSL certificate verification
      '-s', // Silent mode
      '-w', '%{http_code}', // Write HTTP status code
    ];
    
    if (useHttp2) {
      curlArgs.push('--http2'); // Use HTTP/2
    }
    
    if (useClientCert) {
      curlArgs.push(
        '--cert', certPath,
        '--key', keyPath,
        '--cacert', caPath
      );
    }
    
    curlArgs.push(`${BASE_URL}${endpoint}`);
    
    const process = Bun.spawn(curlArgs);
    const output = await new Response(process.stdout).text();
    const exitCode = await process.exited;
    
    if (exitCode === 0) {
      const statusCode = output.slice(-3);
      const responseBody = output.slice(0, -3);
      
      return {
        name,
        success: statusCode.startsWith('2'),
        response: {
          statusCode,
          body: responseBody,
          protocol: useHttp2 ? 'HTTP/2' : 'HTTP/1.1'
        }
      };
    } else {
      return {
        name,
        success: false,
        error: `curl failed with exit code ${exitCode}`
      };
    }
  } catch (error) {
    return {
      name,
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

async function runTests() {
  console.log('🔐 Testing mTLS + HTTP/2 functionality...\n');
  
  const tests = [
    {
      name: 'Health Check (HTTP/2 + mTLS)',
      endpoint: '/health',
      useClientCert: true,
      useHttp2: true
    },
    {
      name: 'API Documentation (HTTP/2 + mTLS)',
      endpoint: '/docs',
      useClientCert: true,
      useHttp2: true
    },
    {
      name: 'OpenAPI Spec (HTTP/2 + mTLS)',
      endpoint: '/docs/json',
      useClientCert: true,
      useHttp2: true
    },
    {
      name: 'Health Check (HTTP/1.1 + mTLS)',
      endpoint: '/health',
      useClientCert: true,
      useHttp2: false
    },
    {
      name: 'Health Check (HTTP/2 without client cert) - should fail',
      endpoint: '/health',
      useClientCert: false,
      useHttp2: true,
      shouldFail: true
    }
  ];
  
  const results: TestResult[] = [];
  
  for (const test of tests) {
    console.log(`Testing: ${test.name}...`);
    const result = await testEndpoint(test.name, test.endpoint, test.useClientCert, test.useHttp2);
    
    // Check if this test should fail (like mTLS without client cert)
    const shouldFail = (test as any).shouldFail || false;
    const testPassed = shouldFail ? !result.success : result.success;
    
    results.push({ ...result, success: testPassed });
    
    if (testPassed) {
      console.log(`✅ ${result.name}: SUCCESS`);
      if (result.response?.statusCode) {
        console.log(`   Status: ${result.response.statusCode}`);
      }
      if (result.response?.protocol) {
        console.log(`   Protocol: ${result.response.protocol}`);
      }
      if (shouldFail) {
        console.log(`   Expected failure: ✓`);
      }
    } else {
      console.log(`❌ ${result.name}: FAILED`);
      if (result.error) {
        console.log(`   Error: ${result.error}`);
      }
      if (shouldFail) {
        console.log(`   Expected failure but got success: ✗`);
      }
    }
    console.log();
  }
  
  // Summary
  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;
  
  console.log('📊 Test Summary:');
  console.log(`   Total tests: ${totalCount}`);
  console.log(`   Passed: ${successCount}`);
  console.log(`   Failed: ${totalCount - successCount}`);
  
  if (successCount === totalCount) {
    console.log('\n🎉 All mTLS + HTTP/2 tests passed!');
  } else {
    console.log('\n⚠️  Some tests failed. Check the configuration.');
  }
}

// Run tests if this script is executed directly
if (import.meta.main) {
  runTests().catch(console.error);
}

export { runTests, testEndpoint };
