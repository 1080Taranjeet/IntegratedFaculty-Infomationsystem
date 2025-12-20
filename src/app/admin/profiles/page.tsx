import { redirect } from 'next/navigation';
import { auth } from '@/app/lib/auth';
import { Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import {
    Users,
    BookOpen,
    Briefcase,
    BarChart3,
    Download,
    Filter,
    Search,
    UserCog
} from 'lucide-react';
import FacultyProfilesTable from '../components/FacultyProfilesTable';
import FacultyStats from '../components/FacultyStats';
import FacultyFilters from '../components/FacultyFilters';
import ExportDialog from '../components/ExportDialog';
import FacultyGridView from '../components/FacultyGridView'; // Add this import
import FacultyAnalytics from '../components/FacultyAnalytics'; // Add this import

// UPDATE: searchParams is now a Promise in Next.js 16+
interface ProfilesPageProps {
    searchParams: Promise<{
        department?: string;
        designation?: string;
        status?: string;
        employmentType?: string;
        search?: string;
        page?: string;
        view?: string;
    }>;
}

export default async function ProfilesPage({ searchParams }: ProfilesPageProps) {
    const session = await auth();

    if (!session?.user || session.user.role !== 'admin') {
        redirect('/auth/login');
    }

    // FIX: Await the searchParams promise
    const params = await searchParams;
    const activeView = params.view || 'list';

    return (
        <div className="min-h-screen bg-bg-primary p-4 md:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-display font-semibold text-text-primary flex items-center gap-3">
                                <UserCog className="h-8 w-8" />
                                Faculty Profiles Management
                            </h1>
                            <p className="text-text-secondary mt-2">
                                Manage, filter, and export faculty data across all departments
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <ExportDialog />
                            <button className="btn-primary flex items-center gap-2">
                                <Download className="h-4 w-4" />
                                Quick Export
                            </button>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <Suspense fallback={<StatsSkeleton />}>
                        <FacultyStats filters={params} /> {/* Pass resolved params */}
                    </Suspense>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <div className="flex items-center gap-2">
                                    <Filter className="h-5 w-5 text-primary-500" />
                                    <CardTitle className="text-lg">Filters</CardTitle>
                                </div>
                                <CardDescription>
                                    Filter faculty by multiple criteria
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <FacultyFilters currentFilters={params} /> {/* Pass resolved params */}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Content Area */}
                    <div className="lg:col-span-3">
                        <Tabs defaultValue={activeView} className="space-y-6">
                            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4">
                                <TabsTrigger value="list" className="flex items-center gap-2">
                                    <Users className="h-4 w-4" />
                                    List View
                                </TabsTrigger>
                                <TabsTrigger value="grid" className="flex items-center gap-2">
                                    <Briefcase className="h-4 w-4" />
                                    Grid View
                                </TabsTrigger>
                                <TabsTrigger value="analytics" className="flex items-center gap-2">
                                    <BarChart3 className="h-4 w-4" />
                                    Analytics
                                </TabsTrigger>
                                <TabsTrigger value="export" className="flex items-center gap-2">
                                    <Download className="h-4 w-4" />
                                    Export
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="list" className="space-y-4">
                                <Suspense fallback={<TableSkeleton />}>
                                    <FacultyProfilesTable filters={params} /> {/* Pass resolved params */}
                                </Suspense>
                            </TabsContent>

                            <TabsContent value="grid" className="space-y-4">
                                <Suspense fallback={<TableSkeleton />}>
                                    <FacultyGridView filters={params} />
                                </Suspense>
                            </TabsContent>

                            <TabsContent value="analytics" className="space-y-4">
                                <Suspense fallback={<TableSkeleton />}>
                                    <FacultyAnalytics filters={params} />
                                </Suspense>
                            </TabsContent>

                            <TabsContent value="export" className="space-y-4">
                                <Card>
                                    <CardContent className="p-6">
                                        <div className="space-y-6">
                                            <h3 className="text-lg font-semibold">Export Configuration</h3>
                                            <ExportDialog detailed={true} />
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatsSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                        <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                        <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}

function TableSkeleton() {
    return (
        <Card className="animate-pulse">
            <CardContent className="p-6">
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-12 bg-gray-200 rounded"></div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}