
import DashboardSidebar from "@/components/dashboard/shared/sidebar";

export default function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="min-h-screen bg-[#F8FAFC] dark:bg-background">
            <div className="flex min-h-screen">
                {/* Desktop Sidebar Only */}
                <div className="hidden shrink-0 lg:block">
                    <DashboardSidebar />
                </div>

                {/* Main Content */}
                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
                    <div className="mx-auto w-full max-w-[1600px]">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
