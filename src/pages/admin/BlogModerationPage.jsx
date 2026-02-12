import { useState, useEffect } from 'react';
import { adminApi } from '../../api/blogApi';
import { Card, Badge, Spinner, Button, TextArea, Input } from '../../components/ui';
import { CheckCircle, XCircle, Edit3, Eye, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export const BlogModerationPage = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [pagination, setPagination] = useState({ page: 0, totalPages: 0, totalElements: 0 });
    const [viewBlog, setViewBlog] = useState(null);
    const [rejectModal, setRejectModal] = useState(null);
    const [editModal, setEditModal] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [editForm, setEditForm] = useState({});
    const [actionLoading, setActionLoading] = useState(false);

    const fetchBlogs = async (params = {}) => {
        setLoading(true);
        try {
            const r = await adminApi.getAdminBlogs({ status: params.status !== undefined ? params.status : statusFilter, page: params.page || 0, size: 10 });
            setBlogs(r.data.content);
            setPagination({ page: r.data.page, totalPages: r.data.totalPages, totalElements: r.data.totalElements });
        } catch (err) { toast.error('Failed to load blogs'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchBlogs(); }, []);

    const handleStatusFilter = (s) => { setStatusFilter(s); fetchBlogs({ status: s, page: 0 }); };

    const handleApprove = async (id) => {
        setActionLoading(true);
        try { await adminApi.approveBlog(id, { adminId: 'admin' }); toast.success('Approved!'); fetchBlogs(); setViewBlog(null); }
        catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setActionLoading(false); }
    };

    const handleReject = async () => {
        if (!rejectReason.trim()) { toast.error('Reason required'); return; }
        setActionLoading(true);
        try { await adminApi.rejectBlog(rejectModal.id, { reason: rejectReason }); toast.success('Rejected'); setRejectModal(null); setRejectReason(''); fetchBlogs(); }
        catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setActionLoading(false); }
    };

    const handleEdit = async () => {
        setActionLoading(true);
        try {
            await adminApi.editBlog(editModal.id, {
                title: editForm.title, excerpt: editForm.excerpt, content: editForm.content,
                tags: typeof editForm.tags === 'string' ? editForm.tags.split(',').map(t => t.trim()) : editForm.tags,
                featuredImageUrl: editForm.featuredImageUrl, authorName: editForm.authorName, authorEmail: editForm.authorEmail,
            });
            toast.success('Updated!'); setEditModal(null); fetchBlogs();
        } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
        finally { setActionLoading(false); }
    };

    const openEdit = (blog) => {
        setEditForm({ title: blog.title, excerpt: blog.excerpt, content: blog.content, tags: blog.tags?.join(', ') || '', featuredImageUrl: blog.featuredImageUrl || '', authorName: blog.authorName, authorEmail: blog.authorEmail });
        setEditModal(blog);
    };

    const statusBadge = (status) => {
        const map = { PUBLISHED: 'success', PENDING: 'warning', REJECTED: 'danger', DRAFT: 'info' };
        return <Badge variant={map[status] || 'info'}>{status}</Badge>;
    };

    return (
        <div className="container mx-auto px-4 py-10">
            <h1 className="text-3xl font-bold text-text-primary mb-8">Blog Moderation</h1>

            <div className="flex flex-wrap gap-2 mb-6">
                {['', 'PENDING', 'PUBLISHED', 'REJECTED', 'DRAFT'].map((s) => (
                    <button key={s} onClick={() => handleStatusFilter(s)}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-all ${statusFilter === s ? 'bg-text-primary text-bg-primary' : 'border border-border-primary text-text-secondary hover:border-text-secondary'}`}>
                        {s || 'All'}
                    </button>
                ))}
            </div>

            {loading ? <Spinner size="lg" /> : blogs.length === 0 ? (
                <Card><p className="text-center text-text-tertiary py-8">No blogs found</p></Card>
            ) : (
                <div className="space-y-3">
                    {blogs.map((blog) => (
                        <Card key={blog.id}>
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="font-semibold text-text-primary truncate">{blog.title}</h3>
                                        {statusBadge(blog.status)}
                                    </div>
                                    <p className="text-text-secondary text-sm truncate">{blog.excerpt}</p>
                                    <div className="flex items-center gap-3 mt-1.5 text-xs text-text-tertiary">
                                        <span>By {blog.authorName}</span>
                                        {blog.createdAt && <span>{format(new Date(blog.createdAt), 'MMM dd, yyyy')}</span>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                    <button onClick={() => setViewBlog(blog)} className="p-2 rounded-lg border border-border-primary hover:bg-bg-hover transition-all" title="View">
                                        <Eye className="w-4 h-4 text-text-secondary" />
                                    </button>
                                    <button onClick={() => openEdit(blog)} className="p-2 rounded-lg border border-border-primary hover:bg-bg-hover transition-all" title="Edit">
                                        <Edit3 className="w-4 h-4 text-text-secondary" />
                                    </button>
                                    {blog.status === 'PENDING' && (
                                        <>
                                            <button onClick={() => handleApprove(blog.id)} className="p-2 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 transition-all" title="Approve">
                                                <CheckCircle className="w-4 h-4 text-emerald-600" />
                                            </button>
                                            <button onClick={() => { setRejectModal(blog); setRejectReason(''); }} className="p-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 transition-all" title="Reject">
                                                <XCircle className="w-4 h-4 text-red-600" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </Card>
                    ))}

                    {pagination.totalPages > 1 && (
                        <div className="flex justify-center mt-6 gap-1.5">
                            {Array.from({ length: pagination.totalPages }, (_, i) => (
                                <button key={i} onClick={() => fetchBlogs({ page: i })}
                                    className={`w-9 h-9 rounded-lg text-sm ${i === pagination.page ? 'bg-text-primary text-bg-primary' : 'border border-border-primary hover:bg-bg-hover text-text-secondary'}`}>{i + 1}</button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* View Modal */}
            {viewBlog && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setViewBlog(null)}>
                    <div className="bg-bg-card rounded-xl border border-border-primary shadow-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-xl font-bold text-text-primary">{viewBlog.title}</h2>
                            <button onClick={() => setViewBlog(null)}><X className="w-5 h-5 text-text-tertiary hover:text-text-primary" /></button>
                        </div>
                        <div className="space-y-2 text-sm text-text-secondary">
                            <p><strong>Status:</strong> {viewBlog.status}</p>
                            <p><strong>Author:</strong> {viewBlog.authorName} ({viewBlog.authorEmail})</p>
                            <p><strong>Excerpt:</strong> {viewBlog.excerpt}</p>
                            <p><strong>Tags:</strong> {viewBlog.tags?.join(', ')}</p>
                            <div><strong>Content:</strong><p className="mt-2 whitespace-pre-wrap text-text-primary border-t border-border-secondary pt-2">{viewBlog.content}</p></div>
                        </div>
                        {viewBlog.status === 'PENDING' && (
                            <div className="flex gap-2 mt-6">
                                <Button variant="success" onClick={() => handleApprove(viewBlog.id)} disabled={actionLoading}>Approve</Button>
                                <Button variant="danger" onClick={() => { setRejectModal(viewBlog); setViewBlog(null); }}>Reject</Button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {rejectModal && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setRejectModal(null)}>
                    <div className="bg-bg-card rounded-xl border border-border-primary shadow-xl p-6 max-w-md w-full" onClick={e => e.stopPropagation()}>
                        <h2 className="text-lg font-bold text-red-600 mb-4">Reject: {rejectModal.title}</h2>
                        <TextArea label="Reason *" placeholder="Explain why..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} />
                        <div className="flex gap-2 mt-4">
                            <Button variant="danger" onClick={handleReject} disabled={actionLoading}>{actionLoading ? 'Rejecting...' : 'Reject'}</Button>
                            <Button variant="secondary" onClick={() => setRejectModal(null)}>Cancel</Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editModal && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setEditModal(null)}>
                    <div className="bg-bg-card rounded-xl border border-border-primary shadow-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <h2 className="text-lg font-bold text-text-primary mb-4">Edit Blog</h2>
                        <div className="space-y-3">
                            <Input label="Title" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} />
                            <TextArea label="Excerpt" value={editForm.excerpt} onChange={(e) => setEditForm({ ...editForm, excerpt: e.target.value })} rows={2} />
                            <TextArea label="Content" value={editForm.content} onChange={(e) => setEditForm({ ...editForm, content: e.target.value })} rows={8} />
                            <Input label="Tags (comma separated)" value={editForm.tags} onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })} />
                            <Input label="Featured Image URL" value={editForm.featuredImageUrl} onChange={(e) => setEditForm({ ...editForm, featuredImageUrl: e.target.value })} />
                        </div>
                        <div className="flex gap-2 mt-5">
                            <Button onClick={handleEdit} disabled={actionLoading}>{actionLoading ? 'Saving...' : 'Save Changes'}</Button>
                            <Button variant="secondary" onClick={() => setEditModal(null)}>Cancel</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
