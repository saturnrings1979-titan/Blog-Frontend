import { useState } from 'react';
import { blogApi } from '../../api/blogApi';
import { Card, Input, TextArea, Button } from '../../components/ui';
import { ContentEditor } from '../../components/editor/ContentEditor';
import { PenTool, Mail, CheckCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export const SubmitBlogPage = () => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        authorName: '', authorEmail: '', authorMobile: '',
        title: '', excerpt: '', content: '', tags: '', featuredImageUrl: '',
    });
    const [otp, setOtp] = useState('');

    const handleStep1 = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            await blogApi.startSubmission({
                authorName: formData.authorName, authorEmail: formData.authorEmail, authorMobile: formData.authorMobile,
                title: formData.title, excerpt: formData.excerpt, contentHtml: formData.content,
                tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
                featuredImageUrl: formData.featuredImageUrl || null,
            });
            toast.success('OTP sent to your email!'); setStep(2);
        } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
        finally { setLoading(false); }
    };

    const handleStep2 = async (e) => {
        e.preventDefault(); setLoading(true);
        try {
            await blogApi.verifySubmission({ email: formData.authorEmail, otp });
            toast.success('Email verified!'); setStep(3);
        }
        catch (err) { toast.error(err.response?.data?.message || 'Invalid OTP'); }
        finally { setLoading(false); }
    };

    const handleStep3 = async () => {
        setLoading(true);
        try {
            await blogApi.finishSubmission({ email: formData.authorEmail });
            toast.success('Blog submitted!'); setStep(4);
        }
        catch (err) { toast.error(err.response?.data?.message || 'Failed to finalize'); }
        finally { setLoading(false); }
    };

    const update = (f) => (e) => setFormData({ ...formData, [f]: e.target.value });

    return (
        <div className="max-w-4xl mx-auto px-6 py-10">
            <h1 className="text-3xl font-bold text-text-primary mb-2">Submit Your Blog</h1>
            <p className="text-text-secondary mb-8">Share your knowledge. 3 simple steps.</p>

            {/* Steps */}
            <div className="flex items-center justify-center gap-3 mb-10">
                {[1, 2, 3].map((s) => (
                    <div key={s} className="flex items-center gap-2">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${step >= s ? 'bg-text-primary text-bg-primary' : 'bg-bg-tertiary text-text-tertiary'
                            }`}>{step > s ? '✓' : s}</div>
                        {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-text-primary' : 'bg-border-primary'}`} />}
                    </div>
                ))}
            </div>

            {step === 1 && (
                <Card>
                    <div className="flex items-center gap-2 mb-5">
                        <PenTool className="w-5 h-5 text-text-secondary" />
                        <h2 className="text-xl font-bold text-text-primary">Write Your Blog</h2>
                    </div>
                    <form onSubmit={handleStep1} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Your Name *" placeholder="John Doe" value={formData.authorName} onChange={update('authorName')} required />
                            <Input label="Email *" type="email" placeholder="john@example.com" value={formData.authorEmail} onChange={update('authorEmail')} required />
                        </div>
                        <Input label="Mobile *" placeholder="+919876543210" value={formData.authorMobile} onChange={update('authorMobile')} required />
                        <Input label="Blog Title *" placeholder="An amazing title..." value={formData.title} onChange={update('title')} required />
                        <TextArea label="Excerpt *" placeholder="Brief summary (2-3 sentences)" rows={2} value={formData.excerpt} onChange={update('excerpt')} required />

                        <div className="space-y-1.5">
                            <label className="block text-sm font-medium text-text-secondary">Content *</label>
                            <ContentEditor
                                initialContent={formData.content}
                                onChange={(html) => setFormData(prev => ({ ...prev, content: html }))}
                            />
                        </div>

                        <Input label="Tags (comma separated)" placeholder="spring-boot, java, tutorial" value={formData.tags} onChange={update('tags')} />
                        <Input label="Featured Image URL (optional)" placeholder="https://images.unsplash.com/..." value={formData.featuredImageUrl} onChange={update('featuredImageUrl')} />
                        <Button type="submit" disabled={loading} className="w-full">
                            {loading ? 'Sending OTP...' : 'Submit & Verify Email'} <ArrowRight className="w-4 h-4 inline ml-1" />
                        </Button>
                    </form>
                </Card>
            )}

            {step === 2 && (
                <Card className="text-center">
                    <Mail className="w-12 h-12 mx-auto text-text-tertiary mb-3" />
                    <h2 className="text-xl font-bold text-text-primary mb-1">Verify Your Email</h2>
                    <p className="text-text-secondary mb-6 text-sm">OTP sent to <strong>{formData.authorEmail}</strong></p>
                    <form onSubmit={handleStep2} className="max-w-xs mx-auto space-y-4">
                        <Input placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)}
                            className="text-center text-xl tracking-widest" maxLength={6} required />
                        <Button type="submit" disabled={loading} className="w-full">{loading ? 'Verifying...' : 'Verify OTP'}</Button>
                    </form>
                </Card>
            )}

            {step === 3 && (
                <Card className="text-center">
                    <CheckCircle className="w-12 h-12 mx-auto text-emerald-500 mb-3" />
                    <h2 className="text-xl font-bold text-text-primary mb-1">Email Verified!</h2>
                    <p className="text-text-secondary mb-6 text-sm">Click below to submit for admin review</p>
                    <Button onClick={handleStep3} disabled={loading}>{loading ? 'Submitting...' : 'Finalize Submission'}</Button>
                </Card>
            )}

            {step === 4 && (
                <Card className="text-center">
                    <div className="text-5xl mb-3">🎉</div>
                    <h2 className="text-2xl font-bold text-text-primary mb-1">Blog Submitted!</h2>
                    <p className="text-text-secondary text-sm mb-6">Pending admin review. You'll get an email once approved.</p>
                    <Button variant="secondary" onClick={() => { setStep(1); setFormData({ authorName: '', authorEmail: '', authorMobile: '', title: '', excerpt: '', content: '', tags: '', featuredImageUrl: '' }); }}>
                        Submit Another
                    </Button>
                </Card>
            )}
        </div>
    );
};
