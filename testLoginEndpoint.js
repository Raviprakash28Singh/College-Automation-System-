import http from 'http';

const testLogin = () => {
  const postData = JSON.stringify({
    loginId: 'ravi',
    password: '2882',
    role: 'student'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Status: ${res.statusCode}`);
    
    let data = '';
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('Response:', data);
      try {
        const parsed = JSON.parse(data);
        if (parsed.success) {
          console.log('✅ LOGIN SUCCESSFUL!');
          console.log('Name:', parsed.name);
          console.log('Role:', parsed.role);
          console.log('Student ID:', parsed.studentId);
        } else {
          console.log('❌ LOGIN FAILED!');
          console.log('Error:', parsed.error);
        }
      } catch (e) {
        console.log('Raw response:', data);
      }
    });
  });

  req.on('error', (e) => {
    console.error('❌ Server connection failed:', e.message);
    console.log('Make sure the server is running on port 5000');
  });

  req.write(postData);
  req.end();
};

console.log('Testing login endpoint for Ravi...');
testLogin();
