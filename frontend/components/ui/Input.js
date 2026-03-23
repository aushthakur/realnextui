import React from 'react';

export const Input = React.forwardRef(({ className = '', error, label, ...props }, ref) => {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium text-foreground mb-1.5">
                    {label}
                </label>
            )}
            <input
                className={`
          flex h-9 w-full rounded-sm border border-slate-300 bg-white px-3 py-1 text-sm 
          ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium 
          placeholder:text-slate-400 
          focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary
          disabled:cursor-not-allowed disabled:opacity-50
          transition-colors
          ${error ? 'border-red-500 focus-visible:ring-red-100' : 'focus:border-primary'}
          ${className}
        `}
                ref={ref}
                {...props}
            />
            {error && (
                <p className="mt-1 text-xs text-destructive">{error}</p>
            )}
        </div>
    );
});

Input.displayName = 'Input';
