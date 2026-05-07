import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getPost,
  deletePost,
  getComments,
  addComment,
  deleteComment,
  toggleLike,
  checkLike,
} from '../api/api';
import { useAuth } from '../context/AuthContext';

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const avatarColor = (s) => {
  const colors = ['#2D5016', '#1A5276', '#7D6608', '#6C3483', '#1A5E30', '#922B21'];
  return colors[((s || 'A').charCodeAt(0)) % colors.length];
};

const PostPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getPost(id)
      .then((r) => {
        setPost(r.data);
        setLikeCount(r.data.likes || 0);
      })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));

    getComments(id)
      .then((r) => setComments(r.data))
      .catch(console.error);

    if (user) {
      checkLike(id)
        .then((r) => setIsLiked(r.data.isLiked))
        .catch(console.error);
    }
  }, [id, navigate, user]);

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setLikeLoading(true);
    try {
      const res = await toggleLike(id);
      setIsLiked(res.data.isLiked);
      setLikeCount(res.data.likes);
    } catch (e) {
      console.error('Like error:', e);
    } finally {
      setLikeLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await deletePost(id);
      navigate('/');
    } catch (e) {
      alert('Error deleting post');
    }
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await addComment({ postId: id, content: comment });
      setComments((prev) => [...prev, res.data]);
      setComment('');
    } catch (e) {
      setError('Error posting comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (e) {
      alert('Error deleting comment');
    }
  };

  const renderContent = (content) => {
    if (!content) return null;
    const paragraphs = content.split('\n\n');
    return paragraphs.map((para, index) => {
      if (para.startsWith('```')) {
        const code = para.replace(/```[a-z]*/g, '').replace(/```/g, '').trim();
        return (
          <pre key={index} style={{ background: '#1a1916', color: '#c8f7a0', padding: '16px 20px', borderRadius: 8, fontSize: 13, overflowX: 'auto', margin: '20px 0', lineHeight: 1.6 }}>
            <code>{code}</code>
          </pre>
        );
      }
      if (para.startsWith('**') && para.endsWith('**')) {
        return (
          <h3 key={index} style={{ fontFamily: 'Playfair Display', fontSize: 19, fontWeight: 600, margin: '24px 0 8px' }}>
            {para.replace(/\*\*/g, '')}
          </h3>
        );
      }
      const html = para
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/`(.*?)`/g, '<code style="background:#f0ede8;padding:2px 6px;border-radius:4px;font-size:13px;font-family:monospace">$1</code>');
      return <p key={index} style={{ marginBottom: 16 }} dangerouslySetInnerHTML={{ __html: html }} />;
    });
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 60, color: '#9B9890' }}>Loading...</div>;
  if (!post) return <div style={{ textAlign: 'center', padding: 60 }}><h3>Post not found</h3><button className="btn btn-secondary" onClick={() => navigate('/')}>Go Home</button></div>;

  const tags = (post.tags || '').split(',').filter((t) => t.trim());

  return (
    <div className="container" style={{ maxWidth: 760, padding: '40px 24px' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')} style={{ marginBottom: 24 }}>Back</button>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        {tags.map((t) => <span key={t} className="tag">{t.trim()}</span>)}
      </div>

      <h1 style={{ fontFamily: 'Playfair Display', fontSize: 32, fontWeight: 700, lineHeight: 1.3, marginBottom: 16 }}>{post.title}</h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32, paddingBottom: 24, borderBottom: '1px solid #E8E6E0' }}>
        <div className="avatar" style={{ background: avatarColor(post.author ? post.author.name : 'U'), fontSize: 12 }}>
          {post.author ? post.author.avatar : 'U'}
        </div>
        <div>
          <p style={{ fontWeight: 500, fontSize: 14 }}>{post.author ? post.author.name : 'Unknown'}</p>
          <p style={{ fontSize: 13, color: '#9B9890' }}>{fmtDate(post.createdAt)} &middot; {post.views} views</p>
        </div>
        {user && (user.id === post.authorId || user.role === 'admin') && (
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/edit/' + post.id)}>Edit</button>
            <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
          </div>
        )}
      </div>

      <div style={{ fontSize: 16, lineHeight: 1.8, marginBottom: 40 }}>{renderContent(post.content)}</div>

      {/* Like Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 0', borderTop: '1px solid #E8E6E0', borderBottom: '1px solid #E8E6E0', marginBottom: 40 }}>
        <button
          onClick={handleLike}
          disabled={likeLoading}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', borderRadius: 10, border: '1.5px solid',
            borderColor: isLiked ? '#e74c3c' : '#E8E6E0',
            background: isLiked ? '#FDEDEC' : '#fff',
            color: isLiked ? '#e74c3c' : '#6B6860',
            fontSize: 15, fontWeight: 500,
            cursor: likeLoading ? 'not-allowed' : 'pointer',
            transition: 'all .2s',
          }}
        >
          <span style={{ fontSize: 18 }}>{isLiked ? '♥' : '♡'}</span>
          {likeCount} {likeCount === 1 ? 'Like' : 'Likes'}
        </button>
        <span style={{ fontSize: 14, color: '#9B9890' }}>{comments.length} comment{comments.length !== 1 ? 's' : ''}</span>
        {!user && (
          <span style={{ fontSize: 13, color: '#9B9890' }}>
            <span onClick={() => navigate('/login')} style={{ color: '#2D5016', cursor: 'pointer', fontWeight: 500 }}>Sign in</span> to like
          </span>
        )}
      </div>

      <h2 style={{ fontFamily: 'Playfair Display', fontSize: 22, fontWeight: 700, marginBottom: 24 }}>Comments ({comments.length})</h2>

      {user ? (
        <div style={{ marginBottom: 28 }}>
          {error && <div className="alert alert-error">{error}</div>}
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Share your thoughts..." style={{ minHeight: 80, marginBottom: 10 }} />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary btn-sm" onClick={handleComment} disabled={submitting || !comment.trim()}>
              {submitting ? 'Posting...' : 'Post comment'}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ marginBottom: 28, padding: '14px 18px', background: '#F5F4F0', borderRadius: 10, fontSize: 14, color: '#6B6860' }}>
          <span onClick={() => navigate('/login')} style={{ color: '#2D5016', fontWeight: 500, cursor: 'pointer' }}>Sign in</span> to leave a comment.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {comments.length === 0 ? (
          <p style={{ color: '#9B9890', fontSize: 14, textAlign: 'center', padding: '24px 0' }}>No comments yet. Be the first!</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} style={{ display: 'flex', gap: 10 }}>
              <div className="avatar" style={{ background: avatarColor(c.author ? c.author.name : 'U'), width: 32, height: 32, fontSize: 11 }}>
                {c.author ? c.author.avatar : 'U'}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontWeight: 500, fontSize: 14 }}>{c.author ? c.author.name : 'User'}</span>
                  <span style={{ fontSize: 12, color: '#9B9890' }}>{fmtDate(c.createdAt)}</span>
                  {user && (user.id === c.authorId || user.role === 'admin') && (
                    <button style={{ color: '#C0392B', marginLeft: 'auto', fontSize: 12, border: 'none', background: 'none', cursor: 'pointer', padding: '2px 8px' }} onClick={() => handleDeleteComment(c.id)}>Delete</button>
                  )}
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.6 }}>{c.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PostPage;