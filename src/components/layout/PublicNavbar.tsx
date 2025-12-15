"use client";

import React, { useState } from "react";
import Link from "next/link";

const PublicNavbar: React.FC = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
                <div className="flex items-center justify-between h-16">
                    {/* Logo/Brand */}
                    <div className="flex-shrink-0">
                        <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">
                            WorkHub
                        </Link>
                    </div>

                    {/* Desktop Navigation - Menu Items */}
                    <div className="hidden md:flex items-center space-x-8">
                        <Link
                            href="/"
                            className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out"
                        >
                            Home
                        </Link>
                        <Link
                            href="/about"
                            className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out"
                        >
                            About
                        </Link>
                        <Link
                            href="/features"
                            className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out"
                        >
                            Features
                        </Link>
                        <Link
                            href="/contact"
                            className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out"
                        >
                            Contact
                        </Link>
                    </div>

                    {/* Desktop Navigation - Auth Buttons */}
                    <div className="hidden md:flex items-center space-x-4">
                        <a
                            href="/login"
                            className="text-gray-800 font-semibold text-lg hover:text-blue-600 transition duration-300 ease-in-out"
                        >
                            Login
                        </a>
                        <a
                            href="/register"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md shadow-md hover:bg-blue-700 transition transform hover:-translate-y-1 hover:scale-105 duration-300 ease-in-out"
                        >
                            Get Started
                        </a>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button
                            onClick={toggleMobileMenu}
                            className="text-gray-700 hover:text-blue-600 focus:outline-none focus:text-blue-600"
                            aria-label="Toggle menu"
                        >
                            <svg
                                className="h-6 w-6"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                {isMobileMenuOpen ? (
                                    <path d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden pb-4">
                        <div className="flex flex-col space-y-3">
                            <Link
                                href="/"
                                className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out px-2 py-2"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Home
                            </Link>
                            <Link
                                href="/about"
                                className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out px-2 py-2"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                About
                            </Link>
                            <Link
                                href="/features"
                                className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out px-2 py-2"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Features
                            </Link>
                            <Link
                                href="/contact"
                                className="text-gray-700 font-medium hover:text-blue-600 transition duration-300 ease-in-out px-2 py-2"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Contact
                            </Link>
                            <div className="border-t border-gray-200 pt-3 mt-3">
                                <a
                                    href="/login"
                                    className="block text-gray-800 font-semibold hover:text-blue-600 transition duration-300 ease-in-out px-2 py-2"
                                >
                                    Login
                                </a>
                                <a
                                    href="/register"
                                    className="block mt-2 px-4 py-2 bg-blue-600 text-white rounded-md shadow-md hover:bg-blue-700 transition duration-300 ease-in-out text-center"
                                >
                                    Get Started
                                </a>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default PublicNavbar;
