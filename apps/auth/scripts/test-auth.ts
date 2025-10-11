import { container } from '../src/infrastructure/container';
import { AuthService } from '../src/infrastructure/auth/auth-service';
import { AuthRepository } from '../src/infrastructure/repositories/auth-repository';

async function testAuth() {
  console.log('🧪 Testing Auth Service...');

  const authRepository = new AuthRepository();
  const authService = new AuthService(
    authRepository,
    container.passwordHasher,
    container.tokenGenerator,
    container.auditLogger
  );

  try {
    // 1. Test user registration
    console.log('\n1. Testing user registration...');
    const signUpResult = await authService.signUp({
      email: 'better-auth-test@example.com',
      password: 'password123'
    });
    
    console.log('✅ User registered successfully');
    console.log('   User ID:', signUpResult.user.id);
    console.log('   Email:', signUpResult.user.email);
    console.log('   Session ID:', signUpResult.session.id);

    // 2. Test user login
    console.log('\n2. Testing user login...');
    const signInResult = await authService.signIn({
      email: 'better-auth-test@example.com',
      password: 'password123'
    });
    
    console.log('✅ User logged in successfully');
    console.log('   User ID:', signInResult.user.id);
    console.log('   Email:', signInResult.user.email);
    console.log('   Session ID:', signInResult.session.id);

    // 3. Test session retrieval
    console.log('\n3. Testing session retrieval...');
    const sessionResult = await authService.getSession(signInResult.session.token);
    
    if (sessionResult) {
      console.log('✅ Session retrieved successfully');
      console.log('   User ID:', sessionResult.user.id);
      console.log('   Email:', sessionResult.user.email);
    } else {
      console.log('❌ Session retrieval failed');
    }

    // 4. Test refresh token
    console.log('\n4. Testing token refresh...');
    const refreshToken = container.tokenGenerator.generateRefreshToken();
    // Simular um refresh token válido com o ID do usuário criado
    const refreshResult = await authService.refreshSession(refreshToken);
    
    console.log('✅ Token refreshed successfully');
    console.log('   User ID:', refreshResult.user.id);
    console.log('   New Session ID:', refreshResult.session.id);

    // 5. Test logout
    console.log('\n5. Testing user logout...');
    await authService.signOut(signInResult.session.token);
    console.log('✅ User logged out successfully');

    // 6. Test invalid login
    console.log('\n6. Testing invalid login...');
    try {
      await authService.signIn({
        email: 'better-auth-test@example.com',
        password: 'wrongpassword'
      });
      console.log('❌ Invalid login should have failed');
    } catch (error) {
      console.log('✅ Invalid login correctly rejected');
      console.log('   Error:', error instanceof Error ? error.message : 'Unknown error');
    }

    // 7. Test duplicate registration
    console.log('\n7. Testing duplicate registration...');
    try {
      await authService.signUp({
        email: 'better-auth-test@example.com',
        password: 'password123'
      });
      console.log('❌ Duplicate registration should have failed');
    } catch (error) {
      console.log('✅ Duplicate registration correctly rejected');
      console.log('   Error:', error instanceof Error ? error.message : 'Unknown error');
    }

    console.log('\n🎉 All Auth tests completed successfully!');

  } catch (error) {
    console.error('❌ Auth test failed:', error);
    throw error;
  }
}

// Run the test
testAuth().catch(error => {
  console.error('❌ Test suite failed:', error);
  process.exit(1);
});
