import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createPost, updatePost, getPost } from '../api/api';

const PostFormPage = ({ editMode = false }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState({ title: '', excerpt: '', content: '', tags: '', status: 'published' });
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editMode && id) {
      getPost(id).then(r => {
        const p = r.data;
        setForm({ title: p.title, excerpt: p.excerpt || '', content: p.content, tags: p.tags || '', status: p.status });
      });
    }
  }, [editMode, id]);

  const f = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  const submit = async () => {
    if (!form.title.trim() || !form.content.trim()) { setErr('Title and content are required.'); return; }
    setLoading(true); setErr('');
    try {
      if (editMode) { await updatePost(id, form); setSuccess('Post updated!'); setTimeout(() => navigate('/dashboard'), 1000); }
      else { await createPost(form); setSuccess('Post published!'); setTimeout(() => navigate('/'), 1000); }
    } catch (e) { setErr(e.response?.data?.error || 'Something went wrong.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ maxWidth: 780, padding: '40px 24px' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(editMode ? '/dashboard' : '/')} style={{ marginBottom: 24 }}>← Back</button>
      <h1 style={{ fontFamily: 'Playfair Display', fontSize: 26, fontWeight: 700, marginBottom: 28 }}>{editMode ? 'Edit Post' : 'Write New Post'}</h1>
      {err && <div className="alert alert-error">{err}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      <div className="form-group"><label>Title *</label><input value={form.title} onChange={e => f('title', e.target.value)} placeholder="Give your post a compelling title..." /></div>
      <div className="form-group"><label>Excerpt</label><input value={form.excerpt} onChange={e => f('excerpt', e.target.value)} placeholder="A brief summary shown in listings..." /></div>
      <div className="form-group"><label>Content *</label><textarea value={form.content} onChange={e => f('content', e.target.value)} style={{ minHeight: 280 }} placeholder="Write your content here...&#10;&#10;Use **bold** and `code`" /><small>Supports **bold**, `code`, and
code blocks
</small></div>
      <div className="form-group"><label>Tags</label><input value={form.tags} onChange={e => f('tags', e.target.value)} placeholder="React, JavaScript, Web Dev (comma-separated)" /></div>
      <div className="form-group"><label>Status</label>
        <select value={form.status} onChange={e => f('status', e.target.value)}>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn btn-primary" onClick={submit} disabled={loading}>{loading ? 'Saving...' : (editMode ? 'Update Post' : 'Publish Post')}</button>
        <button className="btn btn-secondary" onClick={() => navigate(editMode ? '/dashboard' : '/')}>Cancel</button>
      </div>
    </div>
  );
};
export default PostFormPage;