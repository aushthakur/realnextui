const mongoose = require('mongoose');
require('dotenv').config();
const { Lead } = require('./models');

async function run() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const id = '698c7fd9a56294906bec0296';
        const lead = await Lead.findById(id);

        if (!lead) {
            console.log('Lead NOT FOUND in DB');
            const allLeads = await Lead.countDocuments();
            console.log('Total leads in DB:', allLeads);
        } else {
            console.log('Lead Found:');
            console.log(JSON.stringify(lead.toObject(), null, 2));
        }

    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
