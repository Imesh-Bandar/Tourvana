import React, { useState } from 'react';
import { useAuth } from '../../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

function SignUpPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'tourist',
    contact_number: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded shadow">
      <h1 className="text-2xl font-bold mb-4">Sign Up</h1>
      {error && <p className="text-red-500 mb-2">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input className="w-full border p-2" type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} required />
        <input className="w-full border p-2" type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
        <input className="w-full border p-2" type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
        <input className="w-full border p-2" type="text" name="contact_number" placeholder="Contact Number" value={formData.contact_number} onChange={handleChange} />
        <select className="w-full border p-2" name="role" value={formData.role} onChange={handleChange}>
          <option value="tourist">Tourist</option>
          <option value="tour_guide">Tour Guide</option>
          <option value="food_provider">Food Provider</option>
          <option value="event_manager">Event Manager</option>
          <option value="hotel_manager">Hotel Manager</option>
        </select>
        <button className="w-full bg-blue-600 text-white p-2" type="submit">Register</button>
      </form>
    </div>
  );
}

export default SignUpPage;