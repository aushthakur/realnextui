import React from 'react';
import { ArrowTrendingUpIcon, ArrowTrendingDownIcon } from '@heroicons/react/24/outline';
import { cn } from '../../utils/cn';

export const StatCard = ({ title, value, sub, icon: Icon, trend, color = 'text-primary', badge, className }) => (
    <div className={cn(
        "bg-card border border-border rounded-xl p-4 shadow-sm hover:border-border/80 transition-all group",
        className
    )}>
        <div className="flex justify-between items-start mb-3">
            <div className={cn(
                "p-2.5 rounded-lg bg-[#0E1117] border border-white/5 group-hover:scale-110 transition-transform duration-300",
                color
            )}>
                {Icon && <Icon className="h-5 w-5" />}
            </div>
            {trend === 'up' && (
                <span className="flex items-center gap-0.5 text-[11px] text-green-600 font-medium">
                    <ArrowTrendingUpIcon className="h-3 w-3" />
                    {badge}
                </span>
            )}
            {trend === 'down' && (
                <span className="flex items-center gap-0.5 text-[11px] text-red-600 font-medium">
                    <ArrowTrendingDownIcon className="h-3 w-3" />
                    {badge}
                </span>
            )}
        </div>
        <p className="text-[12px] font-medium text-muted-foreground">{title}</p>
        <h3 className="text-xl font-semibold text-foreground mt-1 tracking-normal">{value}</h3>
        {sub && <p className="text-[11px] text-muted-foreground mt-1 font-normal">{sub}</p>}
    </div>
);

export default StatCard;
