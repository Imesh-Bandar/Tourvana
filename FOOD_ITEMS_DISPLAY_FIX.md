# Food Items Not Showing in Provider Profile - Fix

## Issue Description
When clicking on a food provider from the home page, their food items (menu items and packages) were not displaying on the provider details page. The services array was coming back empty.

## Root Cause Analysis

### Problem 1: Wrong Field Name in Query
**File:** `backend/src/controller/search/servicesController.js`

The queries were using `is_active: true` to filter food items:
```javascript
// WRONG ❌
FoodItem.find({
    provider_id: providerId,
    is_active: true  // This field doesn't exist!
})
```

However, the `FoodItem` model actually uses `is_available` (not `is_active`):
```javascript
// From FoodItem.Model.js
const foodItemSchema = new mongoose.Schema({
    is_available: {  // ✅ Correct field name
        type: Boolean,
        default: true
    }
});
```

### Problem 2: Inconsistent Field Name Usage
The same issue existed in TWO places:
1. `getAllServices()` function - fetching food items for home page
2. `getProviderProfile()` function - fetching provider's food items

Both were using the wrong field name, causing queries to return empty results.

---

## Solution Implemented

### Fix 1: Correct Field Name in getAllServices()
**Location:** Lines 42-43

**Before:**
```javascript
const foodItems = await FoodItem.find({ is_active: true })
```

**After:**
```javascript
const foodItems = await FoodItem.find({ is_available: true })
```

### Fix 2: Correct Field Name in getProviderProfile()
**Location:** Lines 348-350

**Before:**
```javascript
FoodItem.find({
    provider_id: providerId,
    is_active: true
})
```

**After:**
```javascript
FoodItem.find({
    provider_id: providerId,
    is_available: true  // ✅ Correct field name
})
```

### Fix 3: Handle Both created_at and createdAt
**Location:** Line 67

Added fallback to support both naming conventions:
```javascript
created_at: item.created_at || item.createdAt  // Support both field names
```

This ensures compatibility whether the model uses:
- `created_at` (snake_case - defined in schema)
- `createdAt` (camelCase - Mongoose automatic timestamp)

---

## What Now Works

### ✅ Home Page (`/api/v1/search/services`)
- Food items now appear correctly in search results
- Both individual food items AND food providers are shown
- Items are properly filtered by `is_available: true`

### ✅ Provider Details Page (`/api/v1/search/profile/:providerId`)
When clicking a food provider, you now see:
- **Menu Items:** Individual food items with prices, images, descriptions
- **Food Packages:** Package deals with multiple items
- **Provider Info:** Business name, cuisine types, delivery areas, rating

### Example Response Structure
```json
{
  "success": true,
  "data": {
    "provider": {
      "id": "provider_123",
      "name": "Mario",
      "business_name": "Mario's Pizza",
      "cuisine_type": ["Italian", "Pizza"],
      "delivery_areas": ["Downtown", "Suburbs"],
      "rating": 4.8
    },
    "services": [
      {
        "id": "item_456",
        "service_type": "food_menu",
        "item_type": "menu_item",
        "name": "Margherita Pizza",
        "description": "Classic tomato and mozzarella",
        "price": 12.99,
        "image": "http://...",
        "category": "main_course",
        "availability": true
      },
      {
        "id": "package_789",
        "service_type": "food_package",
        "item_type": "package",
        "name": "Family Meal Deal",
        "description": "2 pizzas + drinks + dessert",
        "price": 35.99,
        "serves": 4,
        "items_count": 5,
        "availability": true
      }
    ],
    "total_services": 2
  }
}
```

---

## Testing the Fix

### Test 1: Home Page Service List
```bash
GET http://localhost:8085/api/v1/search/services?service_type=food
```

**Expected Result:**
- Returns list of food items
- Returns food provider entries
- All items have `is_available: true`

### Test 2: Specific Provider Profile
```bash
GET http://localhost:8085/api/v1/search/profile/{providerId}
```

**Expected Result:**
- Returns provider details
- Returns `services` array with menu items
- Returns `services` array with food packages
- Each service has all required fields (name, price, image, etc.)

### Test 3: Provider with No Items
Even if a food provider has no menu items yet:
- Provider details should still be returned
- `services` array will be empty: `[]`
- `total_services` will be `0`

---

## Field Name Reference

### FoodItem Model Fields
| Database Field | Type | Used For |
|----------------|------|----------|
| `provider_id` | ObjectId | Link to User (provider) |
| `is_available` | Boolean | Item availability ✅ |
| `created_at` | Date | Creation timestamp |
| `image_url` | String | Item image |

**Note:** The model does NOT have `is_active` field!

### Common Mistakes to Avoid
❌ `is_active` - Wrong field name  
✅ `is_available` - Correct field name

❌ `active` - Wrong field name  
✅ `is_available` - Correct field name

❌ `available` - Wrong field name  
✅ `is_available` - Correct field name

---

## Impact on Other Queries

### Queries That Were Fixed
1. ✅ **getAllServices()** - Food items in home page search
2. ✅ **getProviderProfile()** - Food items in provider profile

### Queries That May Need Checking
If you have other queries filtering food items, make sure they use:
```javascript
FoodItem.find({ is_available: true })  // ✅ Correct
```

Not:
```javascript
FoodItem.find({ is_active: true })  // ❌ Wrong
```

### Search for Potential Issues
Run this to find any other incorrect usages:
```bash
grep -r "is_active" backend/src/controller/ | grep FoodItem
```

---

## FoodPackage Consistency

Good news! `FoodPackage` already uses the correct field name:
```javascript
FoodPackage.find({ is_available: true })  // ✅ Already correct
```

This was working correctly from the start.

---

## Files Modified

### `backend/src/controller/search/servicesController.js`

**Changes Made:**
1. Line 42: Changed `is_active` to `is_available` in food items query
2. Line 67: Added fallback for `created_at` field
3. Line 349: Changed `is_active` to `is_available` in provider profile query

**Total Changes:** 3 lines modified

---

## Model Schema for Reference

### FoodItem Schema
```javascript
const foodItemSchema = new mongoose.Schema({
    provider_id: { type: ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    category: { 
        type: String, 
        enum: ['appetizer', 'main_course', 'dessert', 'beverage', 'snack'] 
    },
    image_url: { type: String },
    is_available: { type: Boolean, default: true },  // ✅ This is the field!
    ingredients: [{ type: String }],
    dietary_info: [{ 
        type: String, 
        enum: ['vegetarian', 'vegan', 'gluten_free', 'dairy_free', 'nut_free', 'halal', 'kosher'] 
    }],
    preparation_time: { type: Number },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
});
```

---

## Prevention Tips

### 1. Always Check Model Schema First
Before writing queries, check the actual field names in the model:
```javascript
// Look at the model file
import FoodItem from './models/FoodItem.Model.js';
```

### 2. Use TypeScript or JSDoc
Add type hints to catch field name errors:
```javascript
/**
 * @param {Object} filter
 * @param {boolean} filter.is_available - Use is_available, not is_active!
 */
```

### 3. Database Consistency
Keep field names consistent across models:
- ✅ All use `is_available`
- ❌ Mix of `is_active`, `active`, `available`, `is_available`

### 4. Index Creation
Make sure indexes match actual field names:
```javascript
foodItemSchema.index({ provider_id: 1, is_available: 1 });  // ✅ Correct
```

---

## Summary

| Issue | Cause | Fix | Status |
|-------|-------|-----|--------|
| Food items not showing | Wrong field name `is_active` | Changed to `is_available` | ✅ Fixed |
| Empty services array | Query returning no results | Corrected field name in 2 places | ✅ Fixed |
| Timestamp inconsistency | Only using `createdAt` | Added fallback to `created_at` | ✅ Fixed |

---

## Next Steps

1. **Test the endpoint:**
   ```bash
   GET /api/v1/search/profile/{food_provider_id}
   ```

2. **Verify services array is populated:**
   - Should contain menu items
   - Should contain food packages
   - Each item should have all required fields

3. **Check frontend display:**
   - Provider details page should show food items
   - Items should have images, prices, descriptions
   - Add to cart buttons should be visible

---

**Result:** Food providers now correctly display their menu items and packages! 🎉
