import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { blogApi } from '../../api/blogApi';
import { Card, Badge, Spinner, Button } from '../../components/ui';
import { Clock, Heart, MessageCircle, Eye, Search, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { useEffect } from 'react';

export const BlogListPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('recent');
    const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });

    const fetchBlogs = useCallback(async (params = {}) => {
        setLoading(true);
        try {
            const response = await blogApi.getBlogs({
                page: params.page || 0, size: 9,
                sort: params.sort || sort,
                search: params.search !== undefined ? params.search : search,
            });
            setBlogs(response.data.content);
            setPagination({ page: response.data.page, totalPages: response.data.totalPages, totalElements: response.data.totalElements });
        } catch (err) { console.error('Failed to load blogs', err); }
        finally { setLoading(false); }
    }, [sort, search]);

    useEffect(() => { fetchBlogs(); }, []);

    const handleSearch = (e) => { e.preventDefault(); fetchBlogs({ search, page: 0 }); };
    const handleSortChange = (s) => { setSort(s); fetchBlogs({ sort: s, page: 0 }); };
    const handlePageChange = (p) => { fetchBlogs({ page: p }); };

    return (
        <div className="container mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold text-text-primary mb-6">All Blogs</h1>

            {/* Search & Filters */}
            <div className="bg-bg-secondary border border-border-primary rounded-xl p-5 mb-8 transition-colors duration-200">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-3.5 w-4 h-4 text-text-tertiary" />
                        <input type="text" placeholder="Search blogs..." value={search}
                            onChange={(e) => setSearch(e.target.value)} className="input-clean w-full pl-10" />
                    </div>
                    <Button type="submit">Search</Button>
                </form>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                    <Filter className="w-4 h-4 text-text-tertiary" />
                    {['recent', 'popular', 'oldest', 'most_commented'].map((s) => (
                        <button key={s} onClick={() => handleSortChange(s)}
                            className={`px-3 py-1 rounded-lg text-sm transition-all ${sort === s ? 'bg-text-primary text-bg-primary' : 'bg-bg-card border border-border-primary text-text-secondary hover:border-text-tertiary'}`}>
                            {s.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? <Spinner size="lg" /> : blogs.length === 0 ? (
                <div className="text-center py-16"><p className="text-text-tertiary text-lg">No blogs found</p></div>
            ) : (
                <>
                    <p className="text-text-tertiary text-sm mb-4">{pagination.totalElements} blog(s)</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {blogs.map((blog) => (
                            <Link to={`/blogs/${blog.slug}`} key={blog.id}>
                                <Card hover className="h-full">
                                    {blog.featuredImageUrl && <img src={blog.featuredImageUrl} alt={blog.title} className="w-full h-44 object-cover rounded-lg mb-4" />}
                                    <div className="space-y-2.5">
                                        <h3 className="text-lg font-semibold text-text-primary line-clamp-2">{blog.title}</h3>
                                        <p className="text-text-secondary text-sm line-clamp-2">{blog.excerpt}</p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {blog.tags?.slice(0, 3).map((tag) => <Badge key={tag}>{tag}</Badge>)}
                                        </div>
                                        <div className="flex items-center justify-between text-xs text-text-tertiary pt-3 border-t border-border-secondary">
                                            <div className="flex items-center space-x-3">
                                                <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" />{blog.likesCount}</span>
                                                <span className="flex items-center gap-1"><MessageCircle className="w-3.5 h-3.5" />{blog.commentsCount}</span>
                                                <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{blog.viewsCount}</span>
                                            </div>
                                            <span>{blog.publishedAt && format(new Date(blog.publishedAt), 'MMM dd, yyyy')}</span>
                                        </div>
                                    </div>
                                </Card>
                            </Link>
                        ))}
                    </div>

                    {pagination.totalPages > 1 && (
                        <div className="flex justify-center mt-8 gap-1.5">
                            <button onClick={() => handlePageChange(pagination.page - 1)} disabled={pagination.page === 0}
                                className="px-3 py-2 rounded-lg border border-border-primary text-sm disabled:opacity-30 hover:bg-bg-hover text-text-primary">Prev</button>
                            {Array.from({ length: pagination.totalPages }, (_, i) => (
                                <button key={i} onClick={() => handlePageChange(i)}
                                    className={`w-9 h-9 rounded-lg text-sm ${i === pagination.page ? 'bg-text-primary text-bg-primary' : 'border border-border-primary hover:bg-bg-hover text-text-primary'}`}>{i + 1}</button>
                            ))}
                            <button onClick={() => handlePageChange(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages - 1}
                                className="px-3 py-2 rounded-lg border border-border-primary text-sm disabled:opacity-30 hover:bg-bg-hover text-text-primary">Next</button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};
