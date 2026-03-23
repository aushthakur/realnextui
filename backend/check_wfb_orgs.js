const waService = require('./services/waService');
require('dotenv').config();

async function checkOrgs() {
    try {
        console.log('Fetching WFB Organizations...');
        const orgs = await waService.getWfbOrganizations();
        console.log('Organizations:', JSON.stringify(orgs, null, 2));
    } catch (error) {
        console.error('Error fetching orgs:', error.message);
    } finally {
        process.exit();
    }
}

checkOrgs();
