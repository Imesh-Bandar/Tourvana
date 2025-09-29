import React from 'react';
import { Link } from 'react-router-dom';

function FooterComponent() {
  return (
    <footer className="bg-gray-800 text-gray-200 py-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-semibold mb-4">Tourvana</h3>
            <p className="text-sm text-gray-400">
              Your one-stop platform for unforgettable travel experiences. Explore, book, and enjoy adventures around the world with trusted guides, cozy stays, and delicious cuisine.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">Home</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition-colors">About</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <p className="text-sm">
              📧 support@tourvana.com<br />
              📞 +1 (555) 123-4567<br />
              🌐 123 Explorer Lane, Adventure City
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 mt-8 pt-4 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Tourvana. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default FooterComponent;