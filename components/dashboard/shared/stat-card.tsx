
"use client";

import type { LucideIcon } from "lucide-react";

interface StatCardProps {
    title: string;
    value: string | number;
    description: string;
    icon: LucideIcon;
    iconColor?: string;
    iconBg?: string;
}

export default function StatCard({
    title,
    value,
    description,
    icon: Icon,
    iconColor = "text-emerald-600 dark:text-emerald-400",
    iconBg = "bg-emerald-50 dark:bg-emerald-500/10",
}: StatCardProps) {
    return (
        <div className="min-w-0 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:!border-gray-700 dark:!bg-[#18181b] sm:p-5">
            {/* Card Header */}
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-500 dark:!text-gray-400 sm:text-sm">
                        {title}
                    </p>

                    <h3 className="mt-2 break-words text-xl font-extrabold tracking-tight text-gray-900 dark:!text-white sm:text-3xl">
                        {value}
                    </h3>
                </div>

                {/* Icon */}
                <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-12 ${iconBg}`}
                >
                    <Icon
                        size={22}
                        className={iconColor}
                    />
                </div>
            </div>

            {/* Card Footer */}
            <div className="mt-4 border-t border-gray-100 pt-3 dark:!border-gray-700">
                <p className="text-xs text-gray-500 dark:!text-gray-400 sm:text-sm">
                    {description}
                </p>
            </div>
        </div>
    );
}
