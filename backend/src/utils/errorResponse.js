/**
 * Custom error response class for API errors
 */
class ErrorResponse extends Error {
    /**
     * Constructor for ErrorResponse
     * @param {string} message - Error message
     * @param {number} statusCode - HTTP status code
     */
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}

export default ErrorResponse;