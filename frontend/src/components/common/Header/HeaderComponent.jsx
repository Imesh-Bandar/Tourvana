import React from 'react';
import { Link } from 'react-router-dom';

function HeaderComponent() {
  return (
    <header className="border-b">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-semibold">Tourvana</Link>
        <nav className="flex items-center gap-4">
          <Link to="/about" className="hover:underline">About</Link>
          <Link to="/signin" className="hover:underline">Sign in</Link>
          <Link to="/signup" className="hover:underline">Sign up</Link>
        </nav>
      </div>
    </header>
  );
}

export default HeaderComponent;