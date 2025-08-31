const fetch = require('node-fetch');

async function testAPI() {
  try {
    // Test health endpoint
    console.log('Testing health endpoint...');
    const healthResponse = await fetch('http://localhost:5000/health');
    const healthData = await healthResponse.json();
    console.log('Health check:', healthData);

    // Test login endpoint
    console.log('\nTesting login endpoint...');
    const loginResponse = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: 'admin',
        password: 'admin123'
      })
    });
    
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);

    if (loginData.success) {
      console.log('\n✅ Login successful! Token:', loginData.data.token.substring(0, 20) + '...');
      
      // Test getting sites with the token
      console.log('\nTesting sites endpoint...');
      const sitesResponse = await fetch('http://localhost:5000/api/sites', {
        headers: {
          'Authorization': `Bearer ${loginData.data.token}`
        }
      });
      
      const sitesData = await sitesResponse.json();
      console.log('Sites response:', sitesData);
    } else {
      console.log('❌ Login failed:', loginData.error);
    }

  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
}

testAPI();
