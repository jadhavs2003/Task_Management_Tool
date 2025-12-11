import React from "react";

const Navbar: React.FC = () => {
  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="flex items-center justify-end h-16">
          <div className="flex space-x-8">
            <a
              href="/login"
              className="text-gray-800 font-semibold text-lg hover:text-blue-600 transition duration-300 ease-in-out"
            >
              Login
            </a>
            <a
              href="/register"
              className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md shadow-md hover:bg-blue-700 transition transform hover:-translate-y-1 hover:scale-105 duration-300 ease-in-out"
            >
              Get Started
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
