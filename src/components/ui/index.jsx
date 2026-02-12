export const Button = ({ children, variant = 'primary', className = '', ...props }) => {
    const variants = {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        outline: 'bg-transparent border border-border-primary text-text-secondary hover:bg-bg-hover font-semibold py-3 px-6 rounded-lg transition-all',
        danger: 'bg-red-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-red-700 transition-all shadow-sm',
        success: 'bg-emerald-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-emerald-700 transition-all shadow-sm',
    };

    return (
        <button
            className={`disabled:opacity-40 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export const Card = ({ children, className = '', hover = false }) => {
    return (
        <div className={`card ${hover ? 'card-hover cursor-pointer' : ''} ${className}`}>
            {children}
        </div>
    );
};

export const Input = ({ label, error, className = '', ...props }) => {
    return (
        <div className="space-y-1.5">
            {label && <label className="block text-sm font-medium text-text-secondary">{label}</label>}
            <input className={`input-clean w-full ${error ? 'border-red-400 focus:ring-red-500' : ''} ${className}`} {...props} />
            {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
    );
};

export const TextArea = ({ label, error, className = '', rows = 4, ...props }) => {
    return (
        <div className="space-y-1.5">
            {label && <label className="block text-sm font-medium text-text-secondary">{label}</label>}
            <textarea className={`input-clean w-full ${error ? 'border-red-400 focus:ring-red-500' : ''} ${className}`} rows={rows} {...props} />
            {error && <p className="text-red-500 text-sm">{error}</p>}
        </div>
    );
};

export const Badge = ({ children, variant = 'info', className = '' }) => {
    const variants = {
        success: 'badge-success',
        warning: 'badge-warning',
        danger: 'badge-danger',
        info: 'badge-info',
    };
    return <span className={`badge ${variants[variant]} ${className}`}>{children}</span>;
};

export const Spinner = ({ size = 'md' }) => {
    const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-2', lg: 'w-10 h-10 border-3' };
    return (
        <div className="flex justify-center items-center py-4">
            <div className={`${sizes[size]} border-border-primary border-t-text-primary rounded-full animate-spin`}></div>
        </div>
    );
};
