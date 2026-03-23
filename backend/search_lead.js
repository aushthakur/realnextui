const mongoose = require('mongoose');
require('dotenv').config();

const leadSchema = new mongoose.Schema({
    client_id: mongoose.Schema.Types.ObjectId,
    name: String,
    activity_logs: Array
}, { collection: 'leads' });

const Lead = mongoose.model('Lead', leadSchema);

async function run() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const id = '698c7fd9a56294906bec0296';
        console.log(`Searching for ID: ${id}`);

        const lead = await Lead.findById(id);
        if (lead) {
            console.log('Lead found!');
            console.log('Name:', lead.name);
            console.log('Client ID:', lead.client_id);
            console.log('Type of Client ID:', typeof lead.client_id);
        } else {
            console.log('Lead NOT found by findById');

            // Try searching by string _id just in case
            const leadByString = await mongoose.connection.db.collection('leads').findOne({ _id: id });
            if (leadByString) {
                console.log('Lead found by raw string _id!');
                console.log('Name:', leadByString.name);
            } else {
                console.log('Lead NOT found even by raw string _id.');

                // Find any lead to see ID format
                const anyLead = await mongoose.connection.db.collection('leads').findOne({});
                if (anyLead) {
                    console.log('Sample Lead ID:', anyLead._id);
                    console.log('Sample Lead ID type:', typeof anyLead._id);
                    console.log('Sample Lead ID constructor:', anyLead._id.constructor.name);
                }
            }
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
