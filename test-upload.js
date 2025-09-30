// Simple test script to verify file upload functionality
const FormData = require('form-data');
const fs = require('fs');
const fetch = require('node-fetch');

async function testRegistrationWithFiles() {
    try {
        // Create a simple test PDF content
        const testPdfContent = Buffer.from('%PDF-1.4\n1 0 obj\n<<\n/Type /Catalog\n/Pages 2 0 R\n>>\nendobj\n2 0 obj\n<<\n/Type /Pages\n/Kids [3 0 R]\n/Count 1\n>>\nendobj\n3 0 obj\n<<\n/Type /Page\n/Parent 2 0 R\n/MediaBox [0 0 612 792]\n>>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \ntrailer\n<<\n/Size 4\n/Root 1 0 R\n>>\nstartxref\n174\n%%EOF');
        
        // Write test PDF to temporary file
        fs.writeFileSync('/tmp/test-document.pdf', testPdfContent);
        
        const formData = new FormData();
        
        // Add basic registration data
        formData.append('name', 'Test Tour Guide');
        formData.append('email', 'test-guide@example.com');
        formData.append('password', 'testpassword123');
        formData.append('role', 'tour_guide');
        formData.append('contact_number', '+1234567890');
        
        // Add tour guide specific data
        formData.append('tour_guide[bio]', 'Experienced tour guide');
        formData.append('tour_guide[experience_level]', 'expert');
        formData.append('tour_guide[languages_spoken]', JSON.stringify(['English', 'Spanish']));
        formData.append('tour_guide[license_number]', 'TG123456');
        formData.append('tour_guide[specializations]', JSON.stringify(['Historical Tours', 'Cultural Tours']));
        formData.append('tour_guide[hourly_rate]', '50');
        
        // Add test PDF file
        formData.append('verification_documents', fs.createReadStream('/tmp/test-document.pdf'));
        
        console.log('Testing registration with file upload...');
        
        const response = await fetch('http://localhost:8085/api/auth/register', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        console.log('Response status:', response.status);
        console.log('Response body:', JSON.stringify(result, null, 2));
        
        // Clean up
        fs.unlinkSync('/tmp/test-document.pdf');
        
        if (response.ok) {
            console.log('✅ Registration with file upload successful!');
        } else {
            console.log('❌ Registration failed:', result.message);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

// Run the test
testRegistrationWithFiles();