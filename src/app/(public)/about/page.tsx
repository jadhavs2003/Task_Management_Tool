export default function About() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-blue-100">
            {/* Hero Section */}
            <section className="py-20 px-8 text-center bg-gradient-to-b from-white via-blue-50 to-white">
                <div className="max-w-5xl mx-auto">
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-6">
                        <span className="bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent">
                            About WorkHub
                        </span>
                    </h1>
                    <p className="text-lg sm:text-xl text-gray-700 max-w-3xl mx-auto leading-relaxed">
                        Empowering teams and individuals to achieve more through intelligent task management
                        and seamless collaboration.
                    </p>
                </div>
            </section>

            {/* Mission Section */}
            <section className="py-16 px-8 max-w-6xl mx-auto">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                            Our Mission
                        </h2>
                        <p className="text-gray-700 text-lg leading-relaxed mb-4">
                            At WorkHub, we believe that productivity shouldn&apos;t be complicated. Our mission is to
                            provide a task management solution that is powerful yet intuitive, helping teams of
                            all sizes stay organized and focused on what matters most.
                        </p>
                        <p className="text-gray-700 text-lg leading-relaxed">
                            We&apos;re committed to building tools that adapt to your workflow, not the other way
                            around. Whether you&apos;re managing a small project or coordinating across multiple teams,
                            WorkHub scales with your needs.
                        </p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-100 to-cyan-100 rounded-2xl p-8 shadow-xl">
                        <div className="space-y-6">
                            <div className="flex items-start space-x-4">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Fast & Efficient</h3>
                                    <p className="text-gray-700">Lightning-fast performance that keeps up with your pace.</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Secure & Private</h3>
                                    <p className="text-gray-700">Enterprise-grade security to protect your data.</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Team Collaboration</h3>
                                    <p className="text-gray-700">Built for teams that work together seamlessly.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="py-16 px-8 bg-white">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-12">
                        Our Core Values
                    </h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="text-center p-8 rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Innovation</h3>
                            <p className="text-gray-700 leading-relaxed">
                                We continuously evolve our platform with cutting-edge features and AI-powered
                                insights to stay ahead of the curve.
                            </p>
                        </div>

                        <div className="text-center p-8 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                            <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-semibold text-gray-900 mb-4">User-Centric</h3>
                            <p className="text-gray-700 leading-relaxed">
                                Every feature we build is designed with you in mind. Your feedback shapes our
                                product roadmap and drives our decisions.
                            </p>
                        </div>

                        <div className="text-center p-8 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <h3 className="text-2xl font-semibold text-gray-900 mb-4">Reliability</h3>
                            <p className="text-gray-700 leading-relaxed">
                                We&apos;re committed to providing a stable, dependable platform that you can trust with
                                your most important work.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Story Section */}
            <section className="py-16 px-8 max-w-6xl mx-auto">
                <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl p-12 text-white shadow-2xl">
                    <h2 className="text-3xl sm:text-4xl font-bold mb-6 text-center">Our Story</h2>
                    <div className="max-w-4xl mx-auto space-y-6 text-lg leading-relaxed">
                        <p>
                            WorkHub was born from a simple observation: teams were spending more time managing
                            their tools than actually getting work done. We saw professionals juggling multiple
                            apps, losing track of tasks, and struggling with complex interfaces that promised
                            productivity but delivered frustration.
                        </p>
                        <p>
                            Our founders, experienced project managers and software engineers, came together with
                            a vision to create something different. They wanted a task management system that
                            felt natural, required minimal training, and actually helped people work better—not
                            just work more.
                        </p>
                        <p>
                            Today, WorkHub serves thousands of teams worldwide, from startups to enterprises. But
                            our mission remains the same: to make task management simple, efficient, and even
                            enjoyable. We&apos;re just getting started, and we&apos;re excited to have you on this journey
                            with us.
                        </p>
                    </div>
                </div>
            </section>

            {/* Team Section */}
            <section className="py-16 px-8 bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl sm:text-4xl font-bold text-center text-gray-900 mb-12">
                        Built by a Passionate Team
                    </h2>
                    <div className="grid md:grid-cols-4 gap-8 text-center">
                        <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
                                JD
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">John Doe</h3>
                            <p className="text-blue-600 font-medium mb-2">CEO & Co-Founder</p>
                            <p className="text-gray-600 text-sm">Visionary leader with 15+ years in tech</p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
                                JS
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Jane Smith</h3>
                            <p className="text-green-600 font-medium mb-2">CTO & Co-Founder</p>
                            <p className="text-gray-600 text-sm">Tech innovator and architecture expert</p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-24 h-24 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
                                MJ
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Mike Johnson</h3>
                            <p className="text-purple-600 font-medium mb-2">Head of Product</p>
                            <p className="text-gray-600 text-sm">UX enthusiast and product strategist</p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                            <div className="w-24 h-24 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
                                SW
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">Sarah Williams</h3>
                            <p className="text-pink-600 font-medium mb-2">Head of Design</p>
                            <p className="text-gray-600 text-sm">Creative director and design thinker</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-8 text-center">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
                        Ready to Transform Your Workflow?
                    </h2>
                    <p className="text-lg text-gray-700 mb-8 max-w-2xl mx-auto">
                        Join thousands of teams who have already discovered a better way to manage their tasks
                        and projects.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a
                            href="/register"
                            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-full shadow-lg hover:opacity-90 hover:scale-105 transition-all duration-300"
                        >
                            Get Started Free
                        </a>
                        <a
                            href="/contact"
                            className="px-8 py-4 border-2 border-blue-600 text-blue-600 font-semibold rounded-full hover:bg-blue-50 hover:scale-105 transition-all duration-300"
                        >
                            Contact Sales
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}
