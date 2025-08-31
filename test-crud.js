#!/usr/bin/env node

// Test script to demonstrate full CRUD functionality
const axios = require('axios')

const BASE_URL = 'http://localhost:5000/api'

async function testLogin() {
  try {
    console.log('🔐 Testing login...')
    const response = await axios.post(`${BASE_URL}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    })
    
    if (response.data.success) {
      console.log('✅ Login successful')
      return response.data.data.token
    } else {
      throw new Error('Login failed')
    }
  } catch (error) {
    console.error('❌ Login failed:', error.message)
    throw error
  }
}

async function testSiteCRUD(token) {
  const headers = { Authorization: `Bearer ${token}` }
  
  console.log('\n🌐 Testing Site CRUD operations...')
  
  // Create a site
  console.log('Creating a new site...')
  const createResponse = await axios.post(`${BASE_URL}/sites`, {
    name: 'My Test Website',
    url: 'https://testsite.com',
    countries: ['United States', 'Canada'],
    carriers: ['Verizon', 'AT&T'],
    messages: 42
  }, { headers })
  
  if (createResponse.data.success) {
    console.log('✅ Site created successfully:', createResponse.data.data.name)
    const siteId = createResponse.data.data.id
    
    // Read the site
    console.log('Reading site...')
    const readResponse = await axios.get(`${BASE_URL}/sites/${siteId}`)
    if (readResponse.data.success) {
      console.log('✅ Site read successfully:', readResponse.data.data.name)
    }
    
    // Update the site
    console.log('Updating site...')
    const updateResponse = await axios.put(`${BASE_URL}/sites/${siteId}`, {
      name: 'My Updated Test Website',
      url: 'https://updated-testsite.com',
      countries: ['United States', 'Canada', 'Mexico'],
      carriers: ['Verizon', 'AT&T', 'T-Mobile'],
      messages: 123
    }, { headers })
    
    if (updateResponse.data.success) {
      console.log('✅ Site updated successfully:', updateResponse.data.data.name)
    }
    
    // List all sites
    console.log('Listing all sites...')
    const listResponse = await axios.get(`${BASE_URL}/sites`)
    if (listResponse.data.success) {
      console.log(`✅ Found ${listResponse.data.count} sites`)
    }
    
    return siteId
  } else {
    throw new Error('Failed to create site')
  }
}

async function testPanelCRUD(token) {
  const headers = { Authorization: `Bearer ${token}` }
  
  console.log('\n👥 Testing Panel Member CRUD operations...')
  
  // Create a panel member
  console.log('Creating a new panel member...')
  const createResponse = await axios.post(`${BASE_URL}/panels`, {
    name: 'John Doe',
    role: 'Leader',
    photo: '/api/placeholder/40/40'
  }, { headers })
  
  if (createResponse.data.success) {
    console.log('✅ Panel member created successfully:', createResponse.data.data.name)
    const memberId = createResponse.data.data.id
    
    // Add monthly data
    console.log('Adding monthly data...')
    const monthlyResponse = await axios.post(`${BASE_URL}/panels/${memberId}/monthly-data`, {
      month: 'August 2025',
      datesWorked: 22,
      workingHours: 176,
      payout: 2500.00,
      totalPaid: 2500.00,
      payDate: '2025-08-31'
    }, { headers })
    
    if (monthlyResponse.data.success) {
      console.log('✅ Monthly data added successfully')
    }
    
    // Read the panel member
    console.log('Reading panel member...')
    const readResponse = await axios.get(`${BASE_URL}/panels/${memberId}`)
    if (readResponse.data.success) {
      console.log('✅ Panel member read successfully:', readResponse.data.data.name)
      console.log(`   Monthly data entries: ${readResponse.data.data.monthlyData.length}`)
    }
    
    // Update the panel member
    console.log('Updating panel member...')
    const updateResponse = await axios.put(`${BASE_URL}/panels/${memberId}`, {
      name: 'John Doe (Updated)',
      role: 'Sub Leader',
      photo: '/api/placeholder/40/40'
    }, { headers })
    
    if (updateResponse.data.success) {
      console.log('✅ Panel member updated successfully:', updateResponse.data.data.name)
    }
    
    // List all panel members
    console.log('Listing all panel members...')
    const listResponse = await axios.get(`${BASE_URL}/panels`)
    if (listResponse.data.success) {
      console.log(`✅ Found ${listResponse.data.count} panel members`)
    }
    
    return memberId
  } else {
    throw new Error('Failed to create panel member')
  }
}

async function cleanupTest(token, siteId, panelId) {
  const headers = { Authorization: `Bearer ${token}` }
  
  console.log('\n🧹 Cleaning up test data...')
  
  // Delete the site
  if (siteId) {
    await axios.delete(`${BASE_URL}/sites/${siteId}`, { headers })
    console.log('✅ Test site deleted')
  }
  
  // Delete the panel member
  if (panelId) {
    await axios.delete(`${BASE_URL}/panels/${panelId}`, { headers })
    console.log('✅ Test panel member deleted')
  }
  
  console.log('✅ Cleanup completed')
}

async function runFullTest() {
  try {
    console.log('🚀 Starting full CRUD test...\n')
    
    // Login
    const token = await testLogin()
    
    // Test Site CRUD
    const siteId = await testSiteCRUD(token)
    
    // Test Panel CRUD
    const panelId = await testPanelCRUD(token)
    
    // Cleanup
    await cleanupTest(token, siteId, panelId)
    
    console.log('\n🎉 All tests completed successfully!')
    console.log('🌐 Your website is now fully dynamic!')
    console.log('📝 Visit http://localhost:3000 to see the admin panel in action')
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message)
    if (error.response?.data) {
      console.error('Server response:', error.response.data)
    }
  }
}

// Run the test
runFullTest()
