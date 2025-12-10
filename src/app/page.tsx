export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-100">
      {/* Hero Section */}
      <section className="flex flex-col items-center px-8 py-16 text-center bg-gradient-to-b from-white via-blue-50 to-white">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-4">
            <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">
              WorkHub Task System
            </span>
          </h1>

          <h2 className="text-lg sm:text-xl md:text-2xl font-medium text-gray-700 mb-6">
            Organize Work. Boost Productivity. Achieve More.           
          </h2>

          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            Simplify your task and project management with an all-in-one platform.
            Assign tasks, track progress, collaborate with your team, and deliver
            projects on time.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-full shadow-lg hover:opacity-90 hover:scale-105 transition-all duration-300">
              Start Your Journey 
            </button>
            <button className="px-8 py-3 border-2 border-cyan-500 text-cyan-600 font-semibold rounded-full hover:bg-cyan-50 hover:scale-105 transition-all duration-300">
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* Daily Task Management Section */}
      <section className="py-20 px-8 bg-white shadow-lg rounded-lg max-w-6xl mx-auto my-16">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
          Why Daily Task Management Matters
        </h2>
        <div className="grid md:grid-cols-3 gap-12 text-center">
          <div className="p-6">
            <div className="mb-6 text-blue-600">
              <svg className="mx-auto w-14 h-14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 7V3m8 4V3M3 11h18M5 19h14a2 2 0 002-2v-5H3v5a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold mb-3">Stay Organized</h3>
            <p className="text-gray-600">Keep track of your daily tasks and deadlines to avoid last-minute rushes and missed appointments.</p>
          </div>
          <div className="p-6">
            <div className="mb-6 text-green-600">
              <svg className="mx-auto w-14 h-14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 8v4l3 3" />
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold mb-3">Boost Productivity</h3>
            <p className="text-gray-600">Prioritize your tasks effectively and focus on what matters most each day.</p>
          </div>
          <div className="p-6">
            <div className="mb-6 text-purple-600">
              <svg className="mx-auto w-14 h-14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                <path d="M10 7a4 4 0 018 0v4h-8z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold mb-3">Reduce Stress</h3>
            <p className="text-gray-600">Manage your workload daily to prevent overwhelm and maintain a healthy work-life balance.</p>
          </div>
        </div>
      </section>

      {/* Modern Task Management Features */}
      <section className="py-20 px-8 bg-gradient-to-r from-gray-50 to-blue-50">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
          Modern Task Management Powered by AI
        </h2>
        <div className="grid md:grid-cols-3 gap-10 text-center max-w-6xl mx-auto">
          <div className="p-8 rounded-xl bg-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="mb-6 text-indigo-600">
              <svg className="mx-auto w-16 h-16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold mb-4">AI-Powered Insights</h3>
            <p className="text-gray-600">Get intelligent suggestions to optimize your schedule and prioritize tasks based on your habits and deadlines.</p>
          </div>
          <div className="p-8 rounded-xl bg-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="mb-6 text-green-600">
              <svg className="mx-auto w-16 h-16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold mb-4">Cross-Device Sync</h3>
            <p className="text-gray-600">Seamlessly sync your tasks across all devices with real-time updates and offline access.</p>
          </div>
          <div className="p-8 rounded-xl bg-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
            <div className="mb-6 text-purple-600">
              <svg className="mx-auto w-16 h-16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold mb-4">Team Collaboration</h3>
            <p className="text-gray-600">Share tasks, assign responsibilities, and track team progress with integrated collaboration tools.</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-8 max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
          Features That Help You Succeed
        </h2>
        <div className="grid md:grid-cols-3 gap-10 text-center">
          <div className="p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="mb-4 text-blue-600">
              <svg className="mx-auto w-12 h-12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 12l2 2 4-4" />
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Easy Organization</h3>
            <p className="text-gray-600">Categorize and prioritize your tasks effortlessly.</p>
          </div>
          <div className="p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="mb-4 text-green-600">
              <svg className="mx-auto w-12 h-12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Fast Performance</h3>
            <p className="text-gray-600">Experience lightning-fast task management.</p>
          </div>
          <div className="p-6 rounded-lg shadow hover:shadow-lg transition">
            <div className="mb-4 text-purple-600">
              <svg className="mx-auto w-12 h-12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                <path d="M10 7a4 4 0 018 0v4h-8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">Secure & Private</h3>
            <p className="text-gray-600">Your data is safe with enterprise-grade security.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
