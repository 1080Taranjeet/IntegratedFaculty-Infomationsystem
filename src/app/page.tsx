"use client"
import Link from 'next/link';
import {
  LucideGraduationCap,
  LucideUsers,
  LucideFileText,
  LucideBarChart3,
  LucideShield,
  LucideCpu,
  LucideBuilding,
  LucideTarget,
  LucideCheckCircle2,
  LucideArrowRight,
  LucideBookOpen,
  LucideLightbulb,
  LucideScale,
  LucideTrendingUp
} from 'lucide-react';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      const user = session.user as any;

      if (user.isApproved) {
        if (user.role === 'admin') {
          router.replace('/admin/dashboard');
        } else {
          router.replace('teacher/dashboard');
        }
      } else {
        router.replace('/auth/pending-approval');
      }
    }
  }, [session, status, router]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-primary-900/20 dark:via-bg-primary dark:to-primary-900/10">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center">
            <div className="inline-flex items-center gap-3 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 px-4 py-2 rounded-full mb-6">
              <LucideTarget className="w-4 h-4" />
              <span className="text-sm font-semibold">SDG-Aligned Platform</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="block text-text-primary">Faculty Management</span>
              <span className="block text-primary-600 dark:text-primary-400">Reimagined</span>
            </h1>
            <p className="text-xl text-text-secondary max-w-3xl mx-auto mb-10">
              A comprehensive SDG-aligned platform for academic institutions to manage faculty profiles,
              track research contributions, and promote transparent governance through digital innovation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/signup"
                className="btn-primary px-8 py-3 text-lg rounded-xl flex items-center gap-2 justify-center"
              >
                Get Started Free
                <LucideArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#features"
                className="px-8 py-3 text-lg border-2 border-primary-500 text-primary-600 dark:text-primary-400 rounded-xl hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
              >
                Explore Features
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SDG Impact Section */}
      <section className="py-20 bg-bg-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-text-primary mb-4">
              Aligned with <span className="text-primary-600 dark:text-primary-400">Sustainable Development Goals</span>
            </h2>
            <p className="text-lg text-text-secondary max-w-3xl mx-auto">
              Our platform directly contributes to achieving global sustainability targets through institutional excellence
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* SDG 4 */}
            <div className="bg-bg-elevated rounded-2xl p-8 border border-border shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-sdg-4 text-white rounded-xl flex items-center justify-center mb-6">
                <LucideGraduationCap className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-sdg-4">SDG 4: Quality Education</h3>
              <p className="text-text-secondary mb-6">
                Ensure inclusive and equitable quality education through comprehensive faculty profiling and continuous development tracking.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Complete academic profiles</span>
                </li>
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Teaching quality monitoring</span>
                </li>
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Lifelong learning tracking</span>
                </li>
              </ul>
            </div>

            {/* SDG 9 */}
            <div className="bg-bg-elevated rounded-2xl p-8 border border-border shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-sdg-9 text-white rounded-xl flex items-center justify-center mb-6">
                <LucideCpu className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-sdg-9">SDG 9: Innovation & Infrastructure</h3>
              <p className="text-text-secondary mb-6">
                Build resilient digital infrastructure that automates administrative processes and fosters innovation.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Automated reporting system</span>
                </li>
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Digital transformation tools</span>
                </li>
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Modern web technologies</span>
                </li>
              </ul>
            </div>

            {/* SDG 16 */}
            <div className="bg-bg-elevated rounded-2xl p-8 border border-border shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-sdg-16 text-white rounded-xl flex items-center justify-center mb-6">
                <LucideScale className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold mb-3 text-sdg-16">SDG 16: Strong Institutions</h3>
              <p className="text-text-secondary mb-6">
                Promote accountable and transparent institutions through systematic data management and governance.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Transparent record keeping</span>
                </li>
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Accountability systems</span>
                </li>
                <li className="flex items-center gap-2">
                  <LucideCheckCircle2 className="w-5 h-5 text-success" />
                  <span>Systematic governance</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-text-primary mb-4">
              Powerful Features for <span className="text-primary-600 dark:text-primary-400">Academic Excellence</span>
            </h2>
            <p className="text-lg text-text-secondary max-w-3xl mx-auto">
              Everything you need to manage faculty data, track research, and streamline institutional processes
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="group bg-bg-elevated rounded-2xl p-8 border border-border hover:border-primary-500 transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 text-primary-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <LucideUsers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Comprehensive Faculty Profiles</h3>
              <p className="text-text-secondary">
                Store complete academic and professional information including qualifications, publications, and achievements.
              </p>
            </div>

            <div className="group bg-bg-elevated rounded-2xl p-8 border border-border hover:border-primary-500 transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 text-primary-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <LucideFileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Automated Reporting</h3>
              <p className="text-text-secondary">
                Generate Excel and PDF reports instantly for audits, accreditations, and administrative reviews.
              </p>
            </div>

            <div className="group bg-bg-elevated rounded-2xl p-8 border border-border hover:border-primary-500 transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 text-primary-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <LucideBarChart3 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Research Analytics</h3>
              <p className="text-text-secondary">
                Track research publications, projects, and contributions with visual analytics and dashboards.
              </p>
            </div>

            <div className="group bg-bg-elevated rounded-2xl p-8 border border-border hover:border-primary-500 transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 text-primary-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <LucideShield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Secure & Compliant</h3>
              <p className="text-text-secondary">
                Enterprise-grade security with role-based access control and data encryption.
              </p>
            </div>

            <div className="group bg-bg-elevated rounded-2xl p-8 border border-border hover:border-primary-500 transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 text-primary-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <LucideBookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Accreditation Ready</h3>
              <p className="text-text-secondary">
                Structured data format that meets NAAC/NBA accreditation requirements and standards.
              </p>
            </div>

            <div className="group bg-bg-elevated rounded-2xl p-8 border border-border hover:border-primary-500 transition-all hover:-translate-y-1">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/40 text-primary-600 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <LucideTrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Performance Tracking</h3>
              <p className="text-text-secondary">
                Monitor faculty growth, development programs, and institutional KPIs over time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Project Information Section */}
      <section className="py-20 bg-gradient-to-br from-bg-secondary to-bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-text-primary mb-6">
                About the <span className="text-primary-600 dark:text-primary-400">Project</span>
              </h2>
              <div className="space-y-4 text-lg text-text-secondary">
                <p>
                  The <strong>Integrated Faculty Management System</strong> is a comprehensive web-based platform designed
                  to help academic institutions maintain complete digital records of their faculty members.
                </p>
                <p>
                  Developed as part of the <strong>PRIT-103 Major Project</strong> by Group 26 from the Information Technology
                  Department, this system addresses the critical need for organized, transparent, and accessible faculty data management.
                </p>
                <p>
                  By replacing traditional manual documentation with a modern digital infrastructure, we're helping institutions
                  achieve <strong>digital transformation</strong> while contributing to global sustainability goals.
                </p>
              </div>

              <div className="mt-8 p-6 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-800">
                <div className="flex items-start gap-4">
                  <LucideLightbulb className="w-6 h-6 text-primary-600 dark:text-primary-400 mt-1" />
                  <div>
                    <h4 className="font-bold text-lg mb-2">Project Impact</h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                        <span>Reduces administrative workload by 70%</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                        <span>Improves data accuracy and accessibility</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-primary-600 rounded-full"></div>
                        <span>Supports institutional accreditation processes</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-bg-elevated rounded-2xl p-8 border border-border shadow-xl">
              <h3 className="text-2xl font-bold mb-6 text-text-primary">Key Project Details</h3>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-sdg-4/10 text-sdg-4 rounded-lg flex items-center justify-center flex-shrink-0">
                    <LucideBuilding className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">Department & Course</h4>
                    <p className="text-text-secondary">Information Technology • PRIT-103 Major Project</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-sdg-9/10 text-sdg-9 rounded-lg flex items-center justify-center flex-shrink-0">
                    <LucideCpu className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">Technology Stack</h4>
                    <p className="text-text-secondary">Next.js 14 • TypeScript • MongoDB • Tailwind CSS • NextAuth</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-sdg-16/10 text-sdg-16 rounded-lg flex items-center justify-center flex-shrink-0">
                    <LucideTarget className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">SDG Alignment</h4>
                    <div className="flex gap-2 mt-2">
                      <span className="px-3 py-1 bg-sdg-4/20 text-sdg-4 rounded-full text-sm font-medium">SDG 4</span>
                      <span className="px-3 py-1 bg-sdg-9/20 text-sdg-9 rounded-full text-sm font-medium">SDG 9</span>
                      <span className="px-3 py-1 bg-sdg-16/20 text-sdg-16 rounded-full text-sm font-medium">SDG 16</span>
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h4 className="font-bold text-lg mb-4">Project Team - Group 26</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-bg-secondary rounded-lg">
                      <div className="font-medium text-text-primary">Team Members</div>
                      <div className="text-sm text-text-secondary mt-1">Information Technology Students</div>
                    </div>
                    <div className="p-4 bg-bg-secondary rounded-lg">
                      <div className="font-medium text-text-primary">Faculty Guide</div>
                      <div className="text-sm text-text-secondary mt-1">Department Faculty</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Transform Your Institution?
          </h2>
          <p className="text-xl mb-10 max-w-3xl mx-auto opacity-90">
            Join the digital transformation journey and contribute to sustainable development goals through better institutional management.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="bg-white text-primary-600 hover:bg-gray-100 px-8 py-3 text-lg font-semibold rounded-xl flex items-center gap-2 justify-center"
            >
              Start Free Trial
              <LucideArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/auth/login"
              className="border-2 border-white text-white hover:bg-white/10 px-8 py-3 text-lg font-semibold rounded-xl"
            >
              Sign In to Account
            </Link>
          </div>
          <p className="mt-8 opacity-75">
            No credit card required • Full access for 30 days • Setup assistance available
          </p>
        </div>
      </section>
    </div>
  );
}