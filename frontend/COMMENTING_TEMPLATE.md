# 📝 Code Commenting Templates

Use these templates when adding comments to files. They're designed to be **beginner-friendly** and **easy to understand** without React knowledge.

---

## 🎨 Component Template

```jsx
/**
 * ========================================
 * [COMPONENT NAME] - [Brief Description]
 * ========================================
 * 
 * PURPOSE:
 * [What does this component do? Why does it exist?]
 * 
 * FEATURES:
 * - [Feature 1]
 * - [Feature 2]
 * - [Feature 3]
 * 
 * USED IN:
 * - [Page 1]
 * - [Page 2]
 * 
 * PROPS:
 * @param {type} propName - Description
 * @param {type} propName2 - Description
 * 
 * EXAMPLE USAGE:
 * <ComponentName 
 *   propName="value" 
 *   propName2={data}
 * />
 */

import React, { useState } from 'react';

function ComponentName({ propName, propName2 }) {
  // State: [Description of what this state does]
  const [stateName, setStateName] = useState(initialValue);
  
  /**
   * [Function Name]
   * [What this function does]
   * 
   * @param {type} param - Description
   * @returns {type} Description
   */
  const handleSomething = (param) => {
    // Step 1: [What happens first]
    // Step 2: [What happens next]
    // Step 3: [Final step]
  };
  
  return (
    <div>
      {/* Description of what this section shows */}
    </div>
  );
}

export default ComponentName;
```

---

## 📄 Page Template

```jsx
/**
 * ========================================
 * [PAGE NAME] - [User Role] Page
 * ========================================
 * 
 * PURPOSE:
 * [What can users do on this page?]
 * 
 * FEATURES:
 * - [Feature 1]
 * - [Feature 2]
 * 
 * USER FLOW:
 * 1. [First thing user sees]
 * 2. [What user can do]
 * 3. [What happens next]
 * 
 * PERMISSIONS:
 * - Accessible to: [User roles]
 * - Requires login: [Yes/No]
 * 
 * ROUTE:
 * URL: /path/to/page
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function PageName() {
  // Get navigation function
  const navigate = useNavigate();
  
  // State: [Description]
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  /**
   * Load Data on Page Load
   * Fetches necessary data when page opens
   */
  useEffect(() => {
    fetchData();
  }, []);
  
  /**
   * Fetch Data Function
   * Gets data from server
   */
  const fetchData = async () => {
    // Implementation
  };
  
  // Show loading while fetching data
  if (loading) {
    return <div>Loading...</div>;
  }
  
  return (
    <div>
      {/* Main content */}
    </div>
  );
}

export default PageName;
```

---

## 🪝 Hook Template

```javascript
/**
 * ========================================
 * use[Name] Hook - [Description]
 * ========================================
 * 
 * PURPOSE:
 * [What does this hook handle?]
 * 
 * FEATURES:
 * - [Feature 1]
 * - [Feature 2]
 * 
 * USAGE:
 * const { state, function1, function2 } = use[Name]();
 * 
 * EXAMPLE:
 * [Show a simple example]
 */

import { useState, useCallback } from 'react';

export const use[Name] = () => {
  // State management
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  /**
   * [Function Name]
   * [What it does]
   * 
   * @param {type} param - Description
   * @returns {Promise<type>} Description
   */
  const functionName = useCallback(async (param) => {
    try {
      setLoading(true);
      // Logic here
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  
  return {
    // State
    data,
    loading,
    error,
    
    // Functions
    functionName,
  };
};
```

---

## 🔧 Utility Function Template

```javascript
/**
 * [Function Name]
 * [Brief description of what it does]
 * 
 * WHY WE NEED THIS:
 * [Explain the use case]
 * 
 * @param {type} param1 - Description
 * @param {type} param2 - Description
 * @returns {type} Description
 * 
 * EXAMPLE:
 * const result = functionName(param1, param2);
 * console.log(result); // Expected output
 */
export const functionName = (param1, param2) => {
  // Step 1: [What happens first]
  
  // Step 2: [What happens next]
  
  // Step 3: [Return result]
  return result;
};
```

---

## 🌐 API Service Template

```javascript
/**
 * [API NAME] API
 * [Description of what this API handles]
 */
export const [apiName]API = {
  /**
   * [Function Name]
   * [What this endpoint does]
   * 
   * @param {Object} params - Request parameters
   * @returns {Promise<Object>} Response data
   * 
   * Usage:
   * const result = await [apiName]API.[functionName](params);
   */
  [functionName]: async (params) => {
    return apiCall('/endpoint', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(params),
    });
  },
};
```

---

## 🔙 Backend Controller Template

```javascript
/**
 * ========================================
 * [CONTROLLER NAME] - [Description]
 * ========================================
 * 
 * PURPOSE:
 * [What does this controller handle?]
 * 
 * ENDPOINTS:
 * - [Endpoint 1]: [What it does]
 * - [Endpoint 2]: [What it does]
 */

/**
 * [Function Name]
 * [What this controller function does]
 * 
 * @route [METHOD] /api/path
 * @access [Public/Private] - [Required role]
 * 
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * 
 * REQUEST BODY:
 * {
 *   field1: "description",
 *   field2: "description"
 * }
 * 
 * RESPONSE:
 * {
 *   success: true,
 *   data: {...}
 * }
 */
exports.functionName = async (req, res) => {
  try {
    // Step 1: Extract data from request
    const { field1, field2 } = req.body;
    
    // Step 2: Validate data
    if (!field1) {
      return res.status(400).json({
        success: false,
        message: 'Field1 is required'
      });
    }
    
    // Step 3: Process data
    const result = await Model.find({ field1 });
    
    // Step 4: Send response
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    // Handle errors
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
```

---

## 🗄️ Backend Model Template

```javascript
/**
 * ========================================
 * [MODEL NAME] Model
 * ========================================
 * 
 * PURPOSE:
 * [What does this data represent?]
 * 
 * USED FOR:
 * - [Use case 1]
 * - [Use case 2]
 * 
 * RELATIONSHIPS:
 * - Related to [Model1] via [field]
 * - Related to [Model2] via [field]
 */

const mongoose = require('mongoose');

/**
 * [Model Name] Schema
 * Defines the structure of [model name] data
 */
const [modelName]Schema = new mongoose.Schema({
  // Field: Description
  fieldName: {
    type: String,
    required: [true, 'Field is required'],
    trim: true,
    // Other validators
  },
  
  // Reference to another model
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
}, {
  timestamps: true  // Adds createdAt and updatedAt automatically
});

/**
 * Pre-save Hook
 * Runs before saving document
 */
[modelName]Schema.pre('save', async function(next) {
  // Do something before save
  next();
});

/**
 * Instance Method
 * Can be called on individual documents
 */
[modelName]Schema.methods.methodName = function() {
  // Do something with this document
};

/**
 * Static Method
 * Can be called on the model itself
 */
[modelName]Schema.statics.staticMethod = function() {
  // Do something with the model
};

module.exports = mongoose.model('[ModelName]', [modelName]Schema);
```

---

## 🛣️ Backend Route Template

```javascript
/**
 * ========================================
 * [FEATURE NAME] Routes
 * ========================================
 * 
 * PURPOSE:
 * [What these routes handle]
 * 
 * BASE PATH: /api/[base-path]
 * 
 * ROUTES:
 * - GET    /               - [Description]
 * - POST   /               - [Description]
 * - GET    /:id            - [Description]
 * - PUT    /:id            - [Description]
 * - DELETE /:id            - [Description]
 * 
 * AUTHENTICATION:
 * - All routes require authentication
 * - [Specific route] requires [role] role
 */

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  functionName1,
  functionName2,
} = require('../controller/[controllerName]');

// Public routes (no login required)
router.get('/public', functionName1);

// Protected routes (login required)
router.use(protect);  // All routes below require login

router.get('/', functionName2);

// Admin only routes
router.delete('/:id', authorize('admin'), functionName3);

module.exports = router;
```

---

## 🎯 Inline Comment Guidelines

### Variable Declarations
```javascript
// Current user's authentication token
const token = localStorage.getItem('token');

// List of all active bookings
const bookings = await api.booking.getTouristBookings();

// Flag to check if user has admin privileges
const isAdmin = user.role === 'admin';
```

### Complex Logic
```javascript
// Calculate total price with discount
// Step 1: Get base price
const basePrice = item.price * quantity;

// Step 2: Apply discount if available
const discount = hasDiscount ? basePrice * 0.1 : 0;

// Step 3: Calculate final price
const finalPrice = basePrice - discount;
```

### Conditional Rendering
```jsx
{/* Show loading spinner while data is being fetched */}
{loading && <Spinner />}

{/* Display error message if something went wrong */}
{error && <Alert message={error} />}

{/* Show content only when data is available */}
{data && <ContentDisplay data={data} />}
```

---

## ✅ Best Practices

### DO ✅
- Explain **WHY**, not just **WHAT**
- Use simple language (assume reader is a beginner)
- Include examples
- Break down complex logic into steps
- Update comments when code changes

### DON'T ❌
- State the obvious (`i++; // increment i`)
- Use jargon without explanation
- Write comments for every line
- Leave outdated comments
- Use comments to hide bad code (refactor instead)

---

## 📚 Example: Well-Commented File

```jsx
/**
 * ========================================
 * BOOKING CARD COMPONENT
 * ========================================
 * 
 * PURPOSE:
 * Displays a single booking with status, details, and actions.
 * 
 * FEATURES:
 * - Shows booking information (date, provider, price)
 * - Displays status badge (pending, confirmed, cancelled)
 * - Provides action buttons (view details, cancel)
 * - Responsive design for mobile and desktop
 * 
 * USED IN:
 * - Tourist Dashboard
 * - Booking History Page
 * - Provider Dashboard
 * 
 * PROPS:
 * @param {Object} booking - Booking data object
 * @param {Function} onCancel - Callback when cancel is clicked
 * @param {Function} onViewDetails - Callback to view full details
 */

import React from 'react';
import { formatBookingDate, getBookingStatusConfig } from '../utils/bookingHelpers';

function BookingCard({ booking, onCancel, onViewDetails }) {
  // Get status configuration (color, label, icon)
  const statusConfig = getBookingStatusConfig(booking.status);
  
  /**
   * Handle Cancel Button Click
   * Asks for confirmation before cancelling
   */
  const handleCancelClick = () => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      onCancel(booking.id);
    }
  };
  
  return (
    <div className="booking-card">
      {/* Header with provider name */}
      <div className="booking-header">
        <h3>{booking.providerName}</h3>
        
        {/* Status badge with dynamic styling */}
        <span className={`status-badge ${statusConfig.color}`}>
          {statusConfig.icon} {statusConfig.label}
        </span>
      </div>
      
      {/* Booking details section */}
      <div className="booking-details">
        {/* Show formatted booking date */}
        <p>Date: {formatBookingDate(booking.date)}</p>
        
        {/* Show number of people */}
        <p>Guests: {booking.numberOfPeople}</p>
        
        {/* Show total price */}
        <p>Price: ${booking.price}</p>
      </div>
      
      {/* Action buttons (only show if not cancelled/completed) */}
      {['pending', 'confirmed'].includes(booking.status) && (
        <div className="booking-actions">
          {/* View details button */}
          <button onClick={() => onViewDetails(booking.id)}>
            View Details
          </button>
          
          {/* Cancel button (only for pending bookings) */}
          {booking.status === 'pending' && (
            <button onClick={handleCancelClick} className="cancel-btn">
              Cancel Booking
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default BookingCard;
```

---

## 🎓 Remember

Good comments are like a conversation with future developers (including yourself). Make them:
- **Clear** - Easy to understand
- **Helpful** - Actually useful
- **Concise** - Not too long
- **Updated** - Keep them current
- **Friendly** - Welcoming to beginners

**Happy Coding! 🚀**
