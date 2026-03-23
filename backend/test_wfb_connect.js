const axios = require('axios');
const https = require('https');

const WA_API_URL = 'https://wfb.backend.niveshsarthi.com';
const WA_EMAIL = 'ratnaker@gmail.com';
const WA_PASSWORD = '123';

const httpsAgent = new https.Agent({
    rejectUnauthorized: false
});

async function testWfb() {
    try {
        console.log('--- Testing WFB Login ---');
        const loginRes = await axios.post(`${WA_API_URL}/auth/login`, {
            email: WA_EMAIL,
            password: WA_PASSWORD
        }, { httpsAgent });

        const token = loginRes.data.access_token || loginRes.data.token || loginRes.data.data?.token;
        console.log('Login Success! Token snippet:', token?.substring(0, 15));

        const headers = { Authorization: `Bearer ${token}` };

        console.log('\n--- Testing Flows ---');
        try {
            const flowsRes = await axios.get(`${WA_API_URL}/flows`, { headers, httpsAgent });
            console.log('Flows count:', Array.isArray(flowsRes.data) ? flowsRes.data.length : 'Not an array');
            console.log('Flows response sample:', JSON.stringify(flowsRes.data).substring(0, 200));
        } catch (e) {
            console.error('Flows failed:', e.message);
        }

        console.log('\n--- Testing Templates ---');
        try {
            const tempRes = await axios.get(`${WA_API_URL}/api/v1/templates`, { headers, httpsAgent });
            console.log('Templates count:', Array.isArray(tempRes.data) ? tempRes.data.length : (tempRes.data.data ? tempRes.data.data.length : 'Unknown'));
            console.log('Templates response sample:', JSON.stringify(tempRes.data).substring(0, 200));
        } catch (e) {
            console.error('Templates failed:', e.message);
        }

        console.log('\n--- Testing Campaigns ---');
        try {
            const campRes = await axios.get(`${WA_API_URL}/api/v1/campaigns`, { headers, httpsAgent });
            console.log('Campaigns count:', Array.isArray(campRes.data) ? campRes.data.length : (campRes.data.data ? campRes.data.data.length : 'Unknown'));
            console.log('Campaigns response sample:', JSON.stringify(campRes.data).substring(0, 200));
        } catch (e) {
            console.error('Campaigns failed:', e.message);
        }

    } catch (error) {
        console.error('Login Error:', error.response?.data || error.message);
    }
}

testWfb();
