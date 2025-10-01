import React from 'react';
import { Link } from 'react-router-dom';

function FooterComponent() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">Touvana</h3>
            <p className="text-gray-400 text-sm">
              Discover the authentic heart of Lanka. Connect with genuine experiences while ensuring a seamless and secure booking process.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default FooterComponent;