'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
    userId: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
}

interface Project {
    _id: string;
    title: string;
    category: string;
    createdAt: string;
    updatedAt: string;
}

export default function AdminProjectsPage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState<Project[]>([]);
    const [projectsLoading, setProjectsLoading] = useState(false);
    const [projectsError, setProjectsError] = useState<string | null>(null);

    // Project form state
    const [projectTitle, setProjectTitle] = useState('');
    const [projectCategory, setProjectCategory] = useState('');
    const [projectFormError, setProjectFormError] = useState<string | null>(null);
    const [projectFormSuccess, setProjectFormSuccess] = useState<string | null>(null);
    const [isSubmittingProject, setIsSubmittingProject] = useState(false);

    useEffect(() => {
        const verifyAuth = async () => {
            try {
                const response = await fetch('/api/auth/verify');
                const data = await response.json();

                if (!data.success || data.user.role !== 'admin') {
                    router.push('/login');
                    return;
                }

                setUser(data.user);
            } catch (error) {
                console.error('Auth verification error:', error);
                router.push('/login');
            } finally {
                setLoading(false);
            }
        };

        verifyAuth();
    }, [router]);

    // Fetch projects
    useEffect(() => {
        const fetchProjects = async () => {
            setProjectsLoading(true);
            setProjectsError(null);

            try {
                const response = await fetch('/api/admin/projects');
                const data = await response.json();

                if (data.success) {
                    setProjects(data.data.projects || []);
                } else {
                    setProjectsError(data.message || 'Failed to fetch projects');
                }
            } catch (error) {
                console.error('Error fetching projects:', error);
                setProjectsError('Failed to fetch projects. Please try again.');
            } finally {
                setProjectsLoading(false);
            }
        };

        if (user) {
            fetchProjects();
        }
    }, [user]);

    const handleProjectSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Clear previous messages
        setProjectFormError(null);
        setProjectFormSuccess(null);

        // Validate form
        if (!projectTitle.trim()) {
            setProjectFormError('Project title is required');
            return;
        }

        if (!projectCategory) {
            setProjectFormError('Project category is required');
            return;
        }

        setIsSubmittingProject(true);

        try {
            const response = await fetch('/api/admin/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: projectTitle.trim(),
                    category: projectCategory,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setProjectFormSuccess('Project created successfully!');
                // Clear form
                setProjectTitle('');
                setProjectCategory('');
                // Refresh projects list
                const refreshResponse = await fetch('/api/admin/projects');
                const refreshData = await refreshResponse.json();
                if (refreshData.success) {
                    setProjects(refreshData.data.projects || []);
                }
            } else {
                setProjectFormError(data.message || 'Failed to create project');
            }
        } catch (error) {
            console.error('Error creating project:', error);
            setProjectFormError('Failed to create project. Please try again.');
        } finally {
            setIsSubmittingProject(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600 font-medium">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-green-600 to-teal-600 bg-clip-text text-transparent">
                    Project Management
                </h1>
                <p className="text-gray-600 mt-2">
                    Add new projects and view all existing projects in the system
                </p>
            </div>

            {/* Project Form */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                    <svg className="w-6 h-6 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add New Project
                </h2>

                <form onSubmit={handleProjectSubmit} className="space-y-6">
                    {/* Success Message */}
                    {projectFormSuccess && (
                        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <p className="text-green-700 font-medium">{projectFormSuccess}</p>
                            </div>
                        </div>
                    )}

                    {/* Error Message */}
                    {projectFormError && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <p className="text-red-700 font-medium">{projectFormError}</p>
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Project Title */}
                        <div>
                            <label htmlFor="projectTitle" className="block text-sm font-semibold text-gray-700 mb-2">
                                Project Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="projectTitle"
                                value={projectTitle}
                                onChange={(e) => setProjectTitle(e.target.value)}
                                placeholder="Enter project title"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                disabled={isSubmittingProject}
                                maxLength={100}
                            />
                        </div>

                        {/* Project Category */}
                        <div>
                            <label htmlFor="projectCategory" className="block text-sm font-semibold text-gray-700 mb-2">
                                Project Category <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="projectCategory"
                                value={projectCategory}
                                onChange={(e) => setProjectCategory(e.target.value)}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                                disabled={isSubmittingProject}
                            >
                                <option value="">Select a category</option>
                                <option value="AI/ML">AI/ML</option>
                                <option value="Software">Software</option>
                                <option value="Web">Web</option>
                                <option value="Mobile">Mobile</option>
                                <option value="Data Science">Data Science</option>
                                <option value="DevOps">DevOps</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmittingProject}
                            className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-md"
                        >
                            {isSubmittingProject ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating...
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    Add Project
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Projects List */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="bg-gradient-to-r from-green-500 to-teal-500 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-white">
                            All Projects ({projects.length})
                        </h2>
                        <div className="bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                            <p className="text-white text-sm font-medium">
                                Total: {projects.length}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {projectsLoading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-green-600 mx-auto"></div>
                            <p className="mt-4 text-gray-600 font-medium">Loading projects...</p>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {projectsError && !projectsLoading && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-6 m-6 rounded-lg">
                        <div className="flex items-center">
                            <svg className="w-6 h-6 text-red-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <p className="text-red-700 font-medium">{projectsError}</p>
                        </div>
                    </div>
                )}

                {/* Projects Table */}
                {!projectsLoading && !projectsError && (
                    <>
                        {projects.length === 0 ? (
                            <div className="text-center py-12">
                                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                </svg>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Projects Found</h3>
                                <p className="text-gray-600">No projects have been created yet. Add your first project above!</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50 border-b border-gray-200">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                S.No
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                Project Title
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                Category
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                                Created Date
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {projects.map((project, index) => (
                                            <tr key={project._id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {index + 1}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {project.title}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        {project.category}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                    {new Date(project.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}