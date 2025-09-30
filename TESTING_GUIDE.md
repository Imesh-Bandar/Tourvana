# Testing Guide - New Features

## Quick Start

### 1. Start the Backend Server
```bash
cd /workspace/backend
npm install  # If not already done
node server.js
```
Expected output: `Tourvana backend server is running at http://localhost:8085`

### 2. Start the Frontend
```bash
cd /workspace/frontend
npm install  # If not already done
npm run dev
```

## Testing Checklist

### ✅ Profile Image Upload (All User Types)

#### Test for Tourist
1. Login as a tourist user
2. Navigate to Profile
3. Click "Edit Profile"
4. Click the camera icon (📷) on profile picture
5. Select an image file
6. Verify image preview appears
7. Click "Save"
8. Verify image persists after page refresh

#### Test for Tour Guide
1. Login as a tour guide
2. Navigate to Profile
3. Follow same steps as tourist
4. Additionally update: bio, experience level, languages, specializations
5. Verify all fields save correctly

#### Test for Food Provider
1. Login as food provider
2. Navigate to Profile
3. Upload profile picture
4. Update: business name, cuisine types, delivery areas
5. Save and verify

#### Test for Event Manager
1. Login as event manager
2. Upload profile picture
3. Update: organization name, event categories
4. Save and verify

#### Test for Hotel Manager
1. Login as hotel manager
2. Upload profile picture
3. Update: hotel name, facilities
4. Save and verify

### ✅ Admin Dashboard Features

#### Test Statistics Display
1. Login as admin
2. Navigate to Admin Dashboard
3. Verify you see:
   - Total Users count
   - Active Users count
   - Pending Verifications count
   - Verified Users count
4. Check "User Roles Distribution" section shows:
   - Tourist count
   - Tour Guide count
   - Food Provider count
   - Event Manager count
   - Hotel Manager count
   - Admin count

#### Test User Table
1. Scroll to "All Users" section
2. Verify table has columns:
   - Username
   - Email
   - User Type (with colored badges)
   - **Status** (NEW - verification_status)
   - Registration Date
   - Actions
3. Check status colors:
   - Green = verified
   - Yellow = pending
   - Red = rejected

#### Test View Details Button
1. Click "View Details" on any user
2. Verify modal opens with:
   - User basic information
   - Role details
   - Verification status
   - Role-specific data
3. Close modal

#### Test Report Generation
1. Scroll to "Report Generation" section
2. Enter your email address
3. Optionally set date range
4. Click "Generate Report"
5. Check console logs for report output
6. Verify success message appears

### ✅ API Testing

#### Test Auth/Me Endpoint
```bash
# Get auth token first (login via frontend)
# Then test:
curl -X GET http://localhost:8085/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

Expected response includes:
- user.id
- user.name
- user.email
- user.role
- user.profile_picture
- user.roles.{role_name} (role-specific data)
- user.verification_status

#### Test Profile Update with Image
```bash
# Using curl with FormData
curl -X PUT http://localhost:8085/api/v1/auth/edit/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "name=Test User" \
  -F "contact_number=1234567890" \
  -F "profile_picture=@/path/to/image.jpg" \
  -F 'tour_guide={"bio":"Updated bio","experience_level":"expert"}'
```

#### Test Statistics Endpoint
```bash
curl -X GET http://localhost:8085/api/v1/admin/users/statistics \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

Expected response:
```json
{
  "success": true,
  "data": {
    "total_users": 50,
    "active_users": 35,
    "pending_verifications": 8,
    "verified_users": 40,
    "role_counts": {
      "tourist": 25,
      "tour_guide": 10,
      "food_provider": 8,
      "event_manager": 5,
      "hotel_manager": 2,
      "admin": 1
    }
  }
}
```

#### Test Report Generation
```bash
curl -X POST http://localhost:8085/api/v1/admin/users/generate-report \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "startDate": "2024-01-01",
    "endDate": "2024-12-31"
  }'
```

## Common Issues and Solutions

### Issue: Image not displaying
**Solution:** 
- Check that backend is serving static files
- Verify image URL: `http://localhost:8085/uploads/profile-pictures/[filename]`
- Check browser console for 404 errors

### Issue: FormData not sending properly
**Solution:**
- Ensure Content-Type header is NOT set for FormData
- Browser automatically sets multipart/form-data boundary

### Issue: Role-specific data not saving
**Solution:**
- Check that JSON.stringify() is used for nested objects in FormData
- Verify backend is parsing the JSON string

### Issue: Statistics not showing
**Solution:**
- Verify admin authentication
- Check MongoDB connection
- Ensure users exist in database

### Issue: Report not generating
**Solution:**
- Check console logs for error messages
- Verify email format is valid
- Check backend console for report output

## Verification Checklist

- [ ] Frontend connects to backend on port 8085
- [ ] All 5 profile pages have image upload button
- [ ] Image preview works before saving
- [ ] Images persist after page refresh
- [ ] Profile fields update correctly for all roles
- [ ] Admin dashboard shows all statistics
- [ ] Role counts display correctly
- [ ] User table shows verification status
- [ ] View Details button opens modal
- [ ] Report generation works
- [ ] Console shows report content

## File Upload Locations

Profile pictures are stored at:
```
/workspace/backend/uploads/profile-pictures/
```

File naming pattern:
```
{userId}-{timestamp}-{originalFilename}
```

Example:
```
6789abcdef123456-1703856789123-profile.jpg
```

## Database Verification

Check user data in MongoDB:
```javascript
// In MongoDB shell
db.users.findOne({ _id: ObjectId("USER_ID") })
```

Verify fields:
- `profile_picture` - Should contain path like `/uploads/profile-pictures/...`
- `roles.{role_name}` - Should contain role-specific data
- `verification_status` - Should be 'pending', 'verified', or 'rejected'

## Success Criteria

✅ All profile pages have working image upload
✅ Images display correctly after upload
✅ All role-specific fields can be edited
✅ Admin dashboard shows complete statistics
✅ Role counts are accurate
✅ User table displays verification status
✅ View Details modal shows full user info
✅ Report generation produces output
✅ No console errors during normal operation

## Next Steps for Production

1. **Email Configuration:**
   - Set up actual email service (SendGrid, AWS SES, etc.)
   - Update `/workspace/backend/src/mail/email.js`
   - Add environment variables for email credentials

2. **Image Optimization:**
   - Add image compression before upload
   - Generate thumbnails for faster loading
   - Consider cloud storage (AWS S3, Cloudinary)

3. **Security Enhancements:**
   - Add rate limiting for file uploads
   - Implement virus scanning for uploaded files
   - Add image content moderation

4. **Performance:**
   - Add caching for statistics
   - Optimize database queries
   - Add pagination for large user lists

## Support

If you encounter any issues:
1. Check backend console for error messages
2. Check browser console for frontend errors
3. Verify all environment variables are set
4. Ensure MongoDB is running and connected
5. Check that all npm packages are installed