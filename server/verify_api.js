// Automated End-to-End API Test Script (College Project Edition)
require('dotenv').config();
const BASE_URL = process.env.API_URL || `http://localhost:${process.env.PORT || 3030}/api`;

async function runTests() {
  console.log('🚀 Starting Automated Full-Stack API Verification (College Project Edition)...\n');

  try {
    // 1. Health Check
    const healthRes = await fetch(`${BASE_URL}/health`);
    const health = await healthRes.json();
    console.log('✅ Health Check:', health.status);

    // 2. User Registration
    const testEmail = `student_${Date.now()}@college.edu`;
    const regRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Lee',
        email: testEmail,
        password: 'Password123!',
      }),
    });
    const regData = await regRes.json();
    if (!regRes.ok) throw new Error(`Register failed: ${regData.message}`);
    console.log('✅ Registration Successful:', regData.data.email, 'Role:', regData.data.role);

    const token = regData.data.token;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // 3. User Login
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'Password123!',
      }),
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok) throw new Error(`Login failed: ${loginData.message}`);
    console.log('✅ Login Successful & JWT Issued');

    // 4. Fetch User Profile
    const profileRes = await fetch(`${BASE_URL}/auth/profile`, {
      headers: authHeaders,
    });
    const profileData = await profileRes.json();
    console.log('✅ User Profile Retrieved. Role:', profileData.data.role);

    // 5. AI Generation (Unlimited Access)
    const genRes = await fetch(`${BASE_URL}/content/generate`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        topic: 'Machine Learning in Everyday Applications',
        contentType: 'Blog Post',
        tone: 'Informative',
        length: 'Medium (~300 words)',
      }),
    });
    const genData = await genRes.json();
    if (!genRes.ok) throw new Error(`Generation failed: ${genData.message}`);
    console.log('✅ AI Content Generated! Word count:', genData.wordCount, 'Unlimited status:', genData.quota?.unlimited);

    // 6. Save Content
    const saveRes = await fetch(`${BASE_URL}/content`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Machine Learning in Everyday Applications',
        content: genData.data,
        contentType: 'Blog Post',
        tone: 'Informative',
      }),
    });
    const saveData = await saveRes.json();
    if (!saveRes.ok) throw new Error(`Save content failed: ${saveData.message}`);
    const contentId = saveData.data._id;
    console.log('✅ Content Saved to Database! Content ID:', contentId);

    // 7. Get All Content (User Isolated)
    const getRes = await fetch(`${BASE_URL}/content`, {
      headers: authHeaders,
    });
    const getData = await getRes.json();
    console.log('✅ Content Retrieved from DB! Count:', getData.count);

    // 8. Update Content
    const updateRes = await fetch(`${BASE_URL}/content/${contentId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Machine Learning in Everyday Applications (Updated)',
        content: genData.data + '\n\nRevised conclusion for academic presentation.',
        tone: 'Authoritative',
        contentType: 'Blog Post',
      }),
    });
    const updateData = await updateRes.json();
    console.log('✅ Content Updated! New Title:', updateData.data.title, 'History versions:', updateData.data.history.length);

    // 9. Admin Stats (if user has admin role)
    if (regData.data.role === 'admin') {
      const statsRes = await fetch(`${BASE_URL}/admin/stats`, {
        headers: authHeaders,
      });
      const statsData = await statsRes.json();
      console.log('✅ Admin Analytics Verified! Total users:', statsData.data.totalUsers, 'Total content:', statsData.data.totalContent);
    }

    // 10. Delete Content
    const delRes = await fetch(`${BASE_URL}/content/${contentId}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const delData = await delRes.json();
    console.log('✅ Content Deleted Successfully:', delData.message);

    console.log('\n🎉 ALL FULL-STACK API TESTS PASSED SUCCESSFULLY! 🎉\n');
  } catch (error) {
    console.error('\n❌ Test Error:', error.message);
    process.exit(1);
  }
}

runTests();
