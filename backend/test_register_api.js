const axios = require('axios');

const testRegister = async () => {
    try {
        const userData = {
            name: 'Test Student API',
            email: 'testapi@careervista.com',
            password: 'password123',
            studentId: 'TEST_API_001',
            department: 'CSE',
            year: 4,
            cgpa: 9.0
        };

        console.log('Sending registration request...');
        const res = await axios.post('http://localhost:5000/api/auth/register', userData);
        console.log('Registration Success!');
        console.log('Token:', res.data.token);
        console.log('User:', res.data.user);
    } catch (error) {
        console.error('Registration Failed');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
};

testRegister();
