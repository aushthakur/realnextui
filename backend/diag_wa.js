require('dotenv').config();
const waService = require('./services/waService');
const mongoose = require('mongoose');

async function debug() {
    try {
        console.log('--- WFB Service Diagnosis ---');
        console.log('API URL:', process.env.WHATSAPP_API_URL);
        console.log('WA Email:', process.env.WA_EMAIL);

        console.log('\n[1] Attempting Super Admin Login (Master Account)...');
        const token = await waService.superAdminLogin();
        console.log('Token snippet:', token?.substring(0, 15));

        console.log('\n[2] Identifying Master Org...');
        const masterId = await waService.getMasterOrgId();
        console.log('Master Org ID:', masterId);

        console.log('\n[3] Fetching Campaigns...');
        const campaigns = await waService.getCampaigns();
        console.log('Campaigns Count:', Array.isArray(campaigns) ? campaigns.length : (campaigns?.data?.length || 'N/A'));

        console.log('\n[4] Fetching Flows...');
        const flows = await waService.getFlows();
        console.log('Flows Count:', Array.isArray(flows) ? flows.length : 'N/A');

    } catch (error) {
        console.error('\nDIAGNOSIS FAILED:');
        console.error(error.message);
        if (error.response?.data) {
            console.error('Response:', JSON.stringify(error.response.data));
        }
    } finally {
        process.exit(0);
    }
}

debug();
