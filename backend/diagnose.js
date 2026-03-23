const jwt = require('jsonwebtoken');
const crypto = require('crypto');

console.log('--- ARCHITECTURE DIAGNOSTIC START ---');
console.log('Node Version:', process.version);
console.log('Platform:', process.platform);
console.log('Arch:', process.arch);
console.log('OpenSSL Config:', process.env.OPENSSL_ia32cap);

try {
    console.log('Test 1: Simple Buffer allocation...');
    const buf = Buffer.alloc(1024);
    console.log('Test 1 Success.');
} catch (e) { console.error('Test 1 Failed:', e.message); }

try {
    console.log('Test 2: Node Crypto Hashing (sha256)...');
    const hash = crypto.createHash('sha256').update('test').digest('hex');
    console.log('Test 2 Success:', hash);
} catch (e) { console.error('Test 2 Failed:', e.message); }

try {
    console.log('Test 3: Node Crypto RandomBytes...');
    const bytes = crypto.randomBytes(32).toString('hex');
    console.log('Test 3 Success:', bytes);
} catch (e) { console.error('Test 3 Failed:', e.message); }

try {
    console.log('Test 4: JWT Signing (HS256)...');
    const token = jwt.sign({ sub: 'test' }, 'secret', { expiresIn: '1h' });
    console.log('Test 4 Success. Token length:', token.length);
} catch (e) {
    console.error('Test 4 Failed:', e.message);
    // If it's SIGILL, we won't even reach here.
}

console.log('--- ARCHITECTURE DIAGNOSTIC COMPLETE ---');
process.exit(0);
