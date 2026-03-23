const axios = require('axios');
require('dotenv').config();

const url = 'https://synditech.in'; // Test with a likely target
const apiKey = process.env.OPENAI_API_KEY || 'your_api_key_here';

async function test() {
    console.log("Testing scraping for:", url);
    let html = '';
    try {
        const response = await axios.get(url, {
            timeout: 8000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });
        html = response.data.toString();
        console.log("Scraping successful. HTML length:", html.length);
    } catch (e) {
        console.log("Scraping failed:", e.message);
    }

    console.log("Testing OpenAI...");
    try {
        const aiResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: "You are an assistant." },
                { role: "user", content: "Say hello and confirm you can see this." }
            ]
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        console.log("OpenAI success:", aiResponse.data.choices[0].message.content);
    } catch (e) {
        console.log("OpenAI failed:", e.response?.data || e.message);
    }
}

test();
