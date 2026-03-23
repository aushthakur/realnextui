const http = require('http');
require('dotenv').config();

const req = http.request({
    hostname: '127.0.0.1',
    port: 5000,
    path: '/api/leads?page=1&limit=12&stage=&status=',
    method: 'GET',
    headers: {
        'Authorization': 'Bearer ' + process.env.MASTER_TOKEN
    }
}, res => {
    let data = '';
    res.on('data', d => { data += d; });
    res.on('end', () => {
        try {
            const parsed = JSON.parse(data);
            console.log('Success:', parsed.success);
            console.log('Leads count:', parsed.data ? parsed.data.length : 'undefined');
            if (parsed.data && parsed.data.length > 0) {
                console.log('Sample lead key names:', Object.keys(parsed.data[0]).join(', '));
            } else {
                console.log('No leads returned.', parsed);
            }
        } catch (e) { console.error('Parse err:', e.message); }
    });
});
req.on('error', console.error);
req.end();
