import React, { useState } from 'react';

const ContactDetailsModal = ({ contact, onClose, onUpdateStatus }) => {
    const [status, setStatus] = useState(contact.status || 'new');
    const [adminNotes, setAdminNotes] = useState(contact.admin_notes || '');
    const [isUpdating, setIsUpdating] = useState(false);

    const handleUpdateStatus = async () => {
        setIsUpdating(true);
        try {
            await onUpdateStatus(contact._id, status, adminNotes);
            onClose();
        } catch (error) {
            console.error('Error updating contact:', error);
        } finally {
            setIsUpdating(false);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'new': return 'bg-yellow-100 text-yellow-800';
            case 'in_progress': return 'bg-blue-100 text-blue-800';
            case 'resolved': return 'bg-green-100 text-green-800';
            case 'closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatStatus = (status) => {
        return status === 'in_progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900">Contact Details</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Basic Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                                <div className="p-3 bg-gray-50 rounded-lg border">
                                    <p className="text-gray-900">{contact.name}</p>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                <div className="p-3 bg-gray-50 rounded-lg border">
                                    <p className="text-gray-900">{contact.email}</p>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                                <div className="p-3 bg-gray-50 rounded-lg border">
                                    <p className="text-gray-900">{contact.phone || 'Not provided'}</p>
                                </div>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Type</label>
                                <div className="p-3 bg-gray-50 rounded-lg border">
                                    <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800 capitalize">
                                        {contact.contactType}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Current Status</label>
                                <div className="p-3 bg-gray-50 rounded-lg border">
                                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(contact.status || 'new')}`}>
                                        {formatStatus(contact.status || 'new')}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Submitted Date</label>
                                <div className="p-3 bg-gray-50 rounded-lg border">
                                    <p className="text-gray-900">{new Date(contact.createdAt).toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subject and Message */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                            <div className="p-3 bg-gray-50 rounded-lg border">
                                <p className="text-gray-900">{contact.subject}</p>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                            <div className="p-4 bg-gray-50 rounded-lg border min-h-[120px]">
                                <p className="text-gray-900 whitespace-pre-wrap">{contact.message}</p>
                            </div>
                        </div>
                    </div>

                    {/* Admin Section */}
                    <div className="border-t border-gray-200 pt-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Actions</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Update Status</label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    <option value="new">New</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="resolved">Resolved</option>
                                    <option value="closed">Closed</option>
                                </select>
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Admin Notes</label>
                            <textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                placeholder="Add notes about this contact submission..."
                                rows={4}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                        {contact.admin_notes && (
                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Previous Admin Notes</label>
                                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                                    <p className="text-gray-700">{contact.admin_notes}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-xl">
                    <div className="flex justify-end space-x-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Close
                        </button>
                        <button
                            onClick={handleUpdateStatus}
                            disabled={isUpdating}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {isUpdating ? 'Updating...' : 'Update Contact'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactDetailsModal;
