import React from 'react';

export const Card = ({ children, className = '', hover = true, ...props }) => {
    return (
        <div
            className={`
        bg-white text-slate-900 rounded-sm border border-slate-200
        ${className}
      `}
            {...props}
        >
            {children}
        </div>
    );
};

export const CardHeader = ({ children, className = '', ...props }) => (
    <div className={`p-4 pb-2 ${className}`} {...props}>
        {children}
    </div>
);

export const CardTitle = ({ children, className = '', ...props }) => (
    <h3 className={`text-sm font-semibold text-slate-800 leading-none ${className}`} {...props}>
        {children}
    </h3>
);

export const CardDescription = ({ children, className = '', ...props }) => (
    <p className={`text-xs text-slate-500 mt-1 ${className}`} {...props}>
        {children}
    </p>
);

export const CardContent = ({ children, className = '', ...props }) => (
    <div className={`p-4 pt-2 ${className}`} {...props}>
        {children}
    </div>
);

export const CardFooter = ({ children, className = '', ...props }) => (
    <div className={`flex items-center p-4 pt-0 ${className}`} {...props}>
        {children}
    </div>
);
