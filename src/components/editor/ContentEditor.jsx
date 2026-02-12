import { useState, useRef, useCallback, useEffect } from 'react';
import { marked } from 'marked';
import {
    Bold, Italic, Strikethrough, Heading1, Heading2, Heading3,
    List, ListOrdered, Code, Quote, Link, Image as ImageIcon,
    Minus, Eye, EyeOff, Type, ImageOff
} from 'lucide-react';

/* ─── Configure marked ─── */
marked.setOptions({
    breaks: true,
    gfm: true,
});

/* ─── Custom image renderer with fallback ─── */
const renderer = new marked.Renderer();
renderer.image = function ({ href, title, text }) {
    const alt = text || '';
    const titleAttr = title ? ` title="${title}"` : '';
    return `<figure class="blog-figure">
        <img src="${href}" alt="${alt}"${titleAttr}
            onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
            class="blog-img" />
        <div class="blog-img-fallback" style="display:none;">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
                <line x1="2" y1="2" x2="22" y2="22"></line>
            </svg>
            <span>Image not available</span>
            <span class="blog-img-fallback-url">${href}</span>
        </div>
        ${alt ? `<figcaption>${alt}</figcaption>` : ''}
    </figure>`;
};
marked.use({ renderer });

/* ─── Toolbar config ─── */
const TOOLBAR = [
    { key: 'bold', icon: Bold, label: 'Bold', prefix: '**', suffix: '**', placeholder: 'bold text', shortcut: 'b' },
    { key: 'italic', icon: Italic, label: 'Italic', prefix: '_', suffix: '_', placeholder: 'italic text', shortcut: 'i' },
    { key: 'strike', icon: Strikethrough, label: 'Strikethrough', prefix: '~~', suffix: '~~', placeholder: 'strikethrough' },
    { key: 'sep1', separator: true },
    { key: 'h1', icon: Heading1, label: 'Heading 1', prefix: '\n# ', suffix: '\n', placeholder: 'Heading 1', block: true },
    { key: 'h2', icon: Heading2, label: 'Heading 2', prefix: '\n## ', suffix: '\n', placeholder: 'Heading 2', block: true },
    { key: 'h3', icon: Heading3, label: 'Heading 3', prefix: '\n### ', suffix: '\n', placeholder: 'Heading 3', block: true },
    { key: 'sep2', separator: true },
    { key: 'ul', icon: List, label: 'Bullet List', prefix: '\n- ', suffix: '\n', placeholder: 'list item', block: true },
    { key: 'ol', icon: ListOrdered, label: 'Numbered List', prefix: '\n1. ', suffix: '\n', placeholder: 'list item', block: true },
    { key: 'blockquote', icon: Quote, label: 'Blockquote', prefix: '\n> ', suffix: '\n', placeholder: 'quote', block: true },
    { key: 'sep3', separator: true },
    { key: 'code', icon: Code, label: 'Inline Code', prefix: '`', suffix: '`', placeholder: 'code' },
    { key: 'codeblock', icon: Type, label: 'Code Block', prefix: '\n```\n', suffix: '\n```\n', placeholder: '// code here', block: true },
    { key: 'hr', icon: Minus, label: 'Horizontal Rule', prefix: '\n---\n', suffix: '', placeholder: '', block: true, noSelect: true },
    { key: 'sep4', separator: true },
    { key: 'link', icon: Link, label: 'Link', special: 'link' },
    { key: 'image', icon: ImageIcon, label: 'Image', special: 'image' },
];

export const ContentEditor = ({ initialContent, onChange }) => {
    const [markdown, setMarkdown] = useState(initialContent || '');
    const [mode, setMode] = useState('write'); // 'write' | 'preview' | 'split'
    const [showImageDialog, setShowImageDialog] = useState(false);
    const [showLinkDialog, setShowLinkDialog] = useState(false);
    const [imageUrl, setImageUrl] = useState('');
    const [imageAlt, setImageAlt] = useState('');
    const [linkUrl, setLinkUrl] = useState('');
    const [linkText, setLinkText] = useState('');
    const textareaRef = useRef(null);

    // Convert markdown to HTML whenever it changes
    useEffect(() => {
        const html = marked.parse(markdown);
        onChange(html);
    }, [markdown]);

    const insertAtCursor = useCallback((prefix, suffix, placeholder, noSelect = false) => {
        const ta = textareaRef.current;
        if (!ta) return;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const selected = markdown.substring(start, end);
        const insert = selected || placeholder;
        const newText = markdown.substring(0, start) + prefix + insert + suffix + markdown.substring(end);
        setMarkdown(newText);

        // Set cursor position after insert
        setTimeout(() => {
            ta.focus();
            if (noSelect) {
                const pos = start + prefix.length + insert.length + suffix.length;
                ta.setSelectionRange(pos, pos);
            } else if (!selected && placeholder) {
                ta.setSelectionRange(start + prefix.length, start + prefix.length + placeholder.length);
            } else {
                const pos = start + prefix.length + insert.length + suffix.length;
                ta.setSelectionRange(pos, pos);
            }
        }, 0);
    }, [markdown]);

    const handleToolbar = useCallback((item) => {
        if (item.special === 'image') {
            setShowImageDialog(true);
            return;
        }
        if (item.special === 'link') {
            const ta = textareaRef.current;
            const selected = ta ? markdown.substring(ta.selectionStart, ta.selectionEnd) : '';
            setLinkText(selected || '');
            setShowLinkDialog(true);
            return;
        }
        insertAtCursor(item.prefix, item.suffix, item.placeholder, item.noSelect);
    }, [insertAtCursor, markdown]);

    const handleInsertImage = () => {
        if (imageUrl.trim()) {
            const alt = imageAlt.trim() || 'image';
            insertAtCursor(`\n![${alt}](`, ')\n', imageUrl.trim());
        }
        setShowImageDialog(false);
        setImageUrl('');
        setImageAlt('');
    };

    const handleInsertLink = () => {
        if (linkUrl.trim()) {
            const text = linkText.trim() || linkUrl.trim();
            insertAtCursor('[', `](${linkUrl.trim()})`, text);
        }
        setShowLinkDialog(false);
        setLinkUrl('');
        setLinkText('');
    };

    const handleKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
            const key = e.key.toLowerCase();
            if (key === 'b') { e.preventDefault(); insertAtCursor('**', '**', 'bold text'); }
            else if (key === 'i') { e.preventDefault(); insertAtCursor('_', '_', 'italic text'); }
            else if (key === 'k') { e.preventDefault(); setShowLinkDialog(true); }
        }
    };

    const htmlPreview = marked.parse(markdown);
    const wordCount = markdown.trim() ? markdown.trim().split(/\s+/).length : 0;

    return (
        <div className="border border-border-primary rounded-xl overflow-hidden bg-bg-card">
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 bg-bg-secondary border-b border-border-primary">
                {TOOLBAR.map((item) =>
                    item.separator ? (
                        <div key={item.key} className="w-px h-6 bg-border-primary mx-1" />
                    ) : (
                        <button
                            key={item.key}
                            type="button"
                            onClick={() => handleToolbar(item)}
                            className="p-1.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors"
                            title={`${item.label}${item.shortcut ? ` (Ctrl+${item.shortcut.toUpperCase()})` : ''}`}
                        >
                            <item.icon size={16} />
                        </button>
                    )
                )}

                {/* Spacer */}
                <div className="flex-1" />

                {/* Mode toggle */}
                <div className="flex items-center bg-bg-tertiary rounded-lg p-0.5">
                    <button type="button" onClick={() => setMode('write')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${mode === 'write' ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}>
                        Write
                    </button>
                    <button type="button" onClick={() => setMode('split')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors hidden md:block ${mode === 'split' ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}>
                        Split
                    </button>
                    <button type="button" onClick={() => setMode('preview')}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors flex items-center gap-1 ${mode === 'preview' ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-tertiary hover:text-text-secondary'}`}>
                        <Eye size={13} /> Preview
                    </button>
                </div>
            </div>

            {/* Editor Area */}
            <div className={`${mode === 'split' ? 'grid grid-cols-2 divide-x divide-border-primary' : ''}`} style={{ minHeight: '400px' }}>
                {/* Write pane */}
                {mode !== 'preview' && (
                    <div className="flex flex-col">
                        <textarea
                            ref={textareaRef}
                            value={markdown}
                            onChange={(e) => setMarkdown(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={`Write your blog content in Markdown...\n\n# Heading 1\n## Heading 2\n\n**bold** _italic_ ~~strikethrough~~\n\n- Bullet list\n1. Numbered list\n\n> Blockquote\n\n\`inline code\`\n\n\`\`\`\ncode block\n\`\`\`\n\n![alt text](image-url)\n[link text](url)\n\n---`}
                            className="flex-1 w-full p-4 bg-transparent text-text-primary font-mono text-sm leading-relaxed resize-none outline-none placeholder:text-text-tertiary/50"
                            style={{ minHeight: '400px' }}
                            spellCheck="false"
                        />
                        <div className="flex items-center justify-between px-4 py-2 border-t border-border-secondary text-text-tertiary text-xs">
                            <span>{wordCount} words · {markdown.length} chars</span>
                            <span>Markdown supported · Ctrl+B bold · Ctrl+I italic · Ctrl+K link</span>
                        </div>
                    </div>
                )}

                {/* Preview pane */}
                {mode !== 'write' && (
                    <div className="p-6 overflow-auto blog-content" style={{ minHeight: '400px', maxHeight: '600px' }}
                        dangerouslySetInnerHTML={{ __html: htmlPreview || '<p class="text-text-tertiary">Nothing to preview yet...</p>' }}
                    />
                )}

                {/* Full preview when in preview mode */}
                {mode === 'preview' && !htmlPreview.trim() && (
                    <div className="flex items-center justify-center p-12 text-text-tertiary">
                        <EyeOff size={20} className="mr-2" /> Switch to Write mode to add content
                    </div>
                )}
            </div>

            {/* Image Insert Dialog */}
            {showImageDialog && (
                <div className="fixed inset-0 bg-bg-overlay z-50 flex items-center justify-center p-4" onClick={() => setShowImageDialog(false)}>
                    <div className="bg-bg-card border border-border-primary rounded-xl p-6 w-full max-w-md shadow-lg animate-scale-in" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                            <ImageIcon size={20} /> Insert Image
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Image URL *</label>
                                <input
                                    type="url"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://example.com/image.jpg"
                                    className="input-clean w-full"
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Alt Text (description)</label>
                                <input
                                    type="text"
                                    value={imageAlt}
                                    onChange={(e) => setImageAlt(e.target.value)}
                                    placeholder="A beautiful sunset"
                                    className="input-clean w-full"
                                />
                            </div>
                            {imageUrl && (
                                <div className="border border-border-secondary rounded-lg p-3 bg-bg-secondary">
                                    <p className="text-xs text-text-tertiary mb-2">Preview:</p>
                                    <img
                                        src={imageUrl}
                                        alt={imageAlt || 'preview'}
                                        className="max-h-32 rounded-md object-cover"
                                        onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'flex'; }}
                                    />
                                    <div className="hidden items-center gap-2 text-text-tertiary text-sm py-4 justify-center">
                                        <ImageOff size={18} /> Could not load image preview
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-2 mt-5">
                            <button type="button" onClick={() => setShowImageDialog(false)}
                                className="btn-secondary flex-1 text-sm py-2">Cancel</button>
                            <button type="button" onClick={handleInsertImage} disabled={!imageUrl.trim()}
                                className="btn-primary flex-1 text-sm py-2 disabled:opacity-40">Insert Image</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Link Insert Dialog */}
            {showLinkDialog && (
                <div className="fixed inset-0 bg-bg-overlay z-50 flex items-center justify-center p-4" onClick={() => setShowLinkDialog(false)}>
                    <div className="bg-bg-card border border-border-primary rounded-xl p-6 w-full max-w-md shadow-lg animate-scale-in" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                            <Link size={20} /> Insert Link
                        </h3>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">URL *</label>
                                <input
                                    type="url"
                                    value={linkUrl}
                                    onChange={(e) => setLinkUrl(e.target.value)}
                                    placeholder="https://example.com"
                                    className="input-clean w-full"
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary mb-1">Link Text</label>
                                <input
                                    type="text"
                                    value={linkText}
                                    onChange={(e) => setLinkText(e.target.value)}
                                    placeholder="Click here"
                                    className="input-clean w-full"
                                />
                            </div>
                        </div>
                        <div className="flex gap-2 mt-5">
                            <button type="button" onClick={() => setShowLinkDialog(false)}
                                className="btn-secondary flex-1 text-sm py-2">Cancel</button>
                            <button type="button" onClick={handleInsertLink} disabled={!linkUrl.trim()}
                                className="btn-primary flex-1 text-sm py-2 disabled:opacity-40">Insert Link</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
