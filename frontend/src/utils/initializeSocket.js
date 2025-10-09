import socketService from '../services/socketService';

/**
 * Initialize socket connection on app load
 * Call this once in your App.jsx or main entry point
 */
export const initializeSocketConnection = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');

    if (token && user) {
        try {
            socketService.connect(token);
            console.log('Socket connection initialized');
        } catch (error) {
            console.error('Failed to initialize socket:', error);
        }
    }
};

export default initializeSocketConnection;

