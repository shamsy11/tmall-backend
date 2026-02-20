const fs = require('fs');

const API_URL = 'http://localhost:3000/api';

async function testUpdate() {
    try {
        console.log('1. Logging in...');
        const loginRes = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ passcode: '1099RR' })
        });
        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log('Login successful. Token obtained.');
        const headers = { Authorization: `Bearer ${token}` };

        // 2. Create a dummy buyer
        console.log('2. Creating dummy buyer...');
        const createFormData = new FormData();
        createFormData.append('full_name', 'Test Buyer');
        createFormData.append('phone_number', '07700000000');

        const createRes = await fetch(`${API_URL}/buyers`, {
            method: 'POST',
            headers: headers, // fetch automatically sets Content-Type for FormData
            body: createFormData
        });
        const createData = await createRes.json();
        const buyerId = createData.id;
        console.log(`Buyer created. ID: ${buyerId}`);

        // 3. Update the buyer
        console.log('3. Updating buyer (text only)...');
        const updateFormData = new FormData();
        updateFormData.append('full_name', 'Updated Name');

        const updateRes = await fetch(`${API_URL}/buyers/${buyerId}`, {
            method: 'PUT',
            headers: headers,
            body: updateFormData
        });

        const updateData = await updateRes.json();
        console.log('Update response status:', updateRes.status);
        console.log('Update response data:', updateData);

        if (updateData.full_name === 'Updated Name') {
            console.log('SUCCESS: Buyer name updated successfully.');
        } else {
            console.log('FAILURE: Buyer name did NOT update. Current name:', updateData.full_name);
        }

        // 4. Cleanup
        await fetch(`${API_URL}/buyers/${buyerId}`, {
            method: 'DELETE',
            headers: headers
        });
        console.log('Cleanup: Buyer deleted.');

    } catch (error) {
        console.error('Error during test:', error);
    }
}

testUpdate();
