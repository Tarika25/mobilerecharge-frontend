const axios = require('axios');

async function checkBackend() {
  try {
    console.log('Checking backend connection...');
    const response = await axios.get('http://localhost:5000/');
    console.log('✅ Backend is running:', response.data);
    
    // Test plans endpoint
    try {
      const plansResponse = await axios.get('http://localhost:5000/api/plans');
      console.log('✅ Plans endpoint working:', plansResponse.data.length || 'Sample data loaded');
    } catch (planError) {
      console.log('❌ Plans endpoint error:', planError.message);
    }
    
  } catch (error) {
    console.log('❌ Backend not running:', error.message);
    console.log('Please start the backend server with: cd backend && npm start');
  }
}

checkBackend();