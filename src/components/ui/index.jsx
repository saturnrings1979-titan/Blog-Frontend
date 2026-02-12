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

export const Pagination = ({ page, totalPages, onPageChange, pageSize, onPageSizeChange, pageSizeOptions = [5, 10, 20, 50] }) => {
    if (totalPages < 1 && page === 0) return null;

    return (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-8 gap-4 px-1">
            {/* Rows per page selector */}
            {onPageSizeChange && (
                <div className="flex items-center gap-2 text-sm text-text-secondary">
                    <span>Rows per page:</span>
                    <select
                        value={pageSize}
                        onChange={(e) => {
                            onPageSizeChange(Number(e.target.value));
                            onPageChange(0);
                        }}
                        className="bg-bg-card border border-border-primary rounded-lg px-2 py-1.5 text-text-primary focus:outline-none focus:ring-2 focus:ring-text-primary transition-all cursor-pointer"
                    >
                        {pageSizeOptions.map(size => (
                            <option key={size} value={size}>{size}</option>
                        ))}
                    </select>
                </div>
            )}

            {/* Page navigation */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(page - 1)}
                    disabled={page === 0}
                    className="px-3 py-2 rounded-lg border border-border-primary text-sm font-medium text-text-primary hover:bg-bg-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    Prev
                </button>

                {/* Page numbers — show smart ellipsis for many pages */}
                <div className="hidden sm:flex gap-1.5">
                    {(() => {
                        const pages = [];
                        for (let i = 0; i < totalPages; i++) {
                            if (totalPages <= 7 || i === 0 || i === totalPages - 1 || (i >= page - 1 && i <= page + 1)) {
                                pages.push(
                                    <button
                                        key={i}
                                        onClick={() => onPageChange(i)}
                                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${i === page
                                                ? 'bg-text-primary text-bg-primary shadow-sm'
                                                : 'border border-border-primary text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                );
                            } else if (pages.length > 0 && pages[pages.length - 1]?.key !== 'ellipsis-' + (i < page ? 'start' : 'end')) {
                                pages.push(
                                    <span key={'ellipsis-' + (i < page ? 'start' : 'end')} className="flex items-center justify-center w-9 h-9 text-text-tertiary">…</span>
                                );
                            }
                        }
                        return pages;
                    })()}
                </div>

                {/* Mobile: simple text */}
                <span className="sm:hidden text-sm text-text-secondary font-medium px-2">
                    Page {page + 1} of {totalPages || 1}
                </span>

                <button
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= totalPages - 1}
                    className="px-3 py-2 rounded-lg border border-border-primary text-sm font-medium text-text-primary hover:bg-bg-hover disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                    Next
                </button>
            </div>
        </div>
    );
};
