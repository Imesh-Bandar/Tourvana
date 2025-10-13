/**
 * Token Validation Utility
 * Validates JWT tokens before use
 */

/**
 * Check if a token is a valid JWT format
 * @param {string} token - JWT token to validate
 * @returns {boolean} - True if valid JWT format
 */
export const isValidJWT = (token) => {
    if (!token || typeof token !== 'string') {
        return false;
    }

    // Remove any whitespace
    token = token.trim();

    // JWT should have 3 parts separated by dots
    const parts = token.split('.');
    if (parts.length !== 3) {
        console.error('Invalid JWT: Should have 3 parts, has', parts.length);
        return false;
    }

    // Each part should be base64 encoded
    try {
        // Try to decode each part
        parts.forEach((part, index) => {
            if (part.length === 0) {
                throw new Error(`Part ${index} is empty`);
            }
            // Base64 decode test
            atob(part.replace(/-/g, '+').replace(/_/g, '/'));
        });
        return true;
    } catch (error) {
        console.error('Invalid JWT: Failed to decode', error.message);
        return false;
    }
};

/**
 * Get token from localStorage and validate it
 * @returns {string|null} - Valid token or null
 */
export const getValidToken = () => {
    const token = localStorage.getItem('token');

    if (!token) {
        console.warn('No token found in localStorage');
        return null;
    }

    if (!isValidJWT(token)) {
        console.error('Token in localStorage is malformed. Clearing...');
        localStorage.removeItem('token');
        return null;
    }

    return token;
};

/**
 * Safely store token after validation
 * @param {string} token - JWT token to store
 * @returns {boolean} - True if stored successfully
 */
export const setValidToken = (token) => {
    if (!token) {
        console.error('Cannot store empty token');
        return false;
    }

    if (!isValidJWT(token)) {
        console.error('Cannot store invalid JWT token');
        return false;
    }

    localStorage.setItem('token', token);
    return true;
};

/**
 * Clear token from localStorage
 */
export const clearToken = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
};

export default {
    isValidJWT,
    getValidToken,
    setValidToken,
    clearToken
};

