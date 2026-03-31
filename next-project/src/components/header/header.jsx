import React from "react";

const Header = () => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="bg-emerald-500 text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold">
              IK
            </div>
            <span className="text-xl font-bold text-gray-900">Cash Lo</span>
          </div>

          {/* WhatsApp Button */}
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-2 text-emerald-600 hover:text-emerald-700"
          >
            <i className="fab fa-whatsapp text-2xl"></i>
            <span className="hidden sm:inline font-medium">WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;
