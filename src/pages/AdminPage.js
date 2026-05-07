import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPosts, getAdminStats, getUsers, updateUserRole, adminDeletePost } from '../api/api';
import { useAuth } from '../context/AuthContext';

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const avatarColor = (s) => {
  const colors = ['#2D5016', '#1A5276', '#7D6608', '#6C3483'];
  return colors[((s || 'A').charCodeAt(0)) % colors.length];
};

const AdminPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roleLoading, setRoleLoading] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    loadData();
  }, [user, navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [postsRes, statsRes, usersRes] = await Promise.all([
        getPosts(),
        getAdminStats(),
        getUsers(),
      ]);
      setPosts(postsRes.data);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (e) {
      console.error('Admin load error:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await adminDeletePost(postId);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      setStats((prev) => prev ? { ...prev, totalPosts: prev.totalPosts - 1 } : prev);
    } catch (e) {
      alert('Error deleting post');
    }
  };

  const handleRoleChange = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!window.confirm('Change role to ' + newRole + '?')) return;
    setRoleLoading(userId);
    try {
      await updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => u.id === userId ? { ...u, role: newRole } : u)
      );
    } catch (e) {
      alert('Error updating role');
    } finally {
      setRoleLoading('');
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 60, color: '#9B9890' }}>Loading...</div>;
  }

  const statCards = stats ? [
    { label: 'Total Users', value: stats.totalUsers },
    { label: 'Total Posts', value: stats.totalPosts },
    { label: 'Published', value: stats.publishedPosts },
    { label: 'Total Comments', value: stats.totalComments },
    { label: 'Total Likes', value: stats.totalLikes },
    { label: 'Drafts', value: stats.draftPosts },
  ] : [];

  const tabs = ['overview', 'posts', 'users'];

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
        <span className="badge badge-red">Admin</span>
        <h1 style={{ fontFamily: 'Playfair Display', fontSize: 26, fontWeight: 700 }}>Admin Panel</h1>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {statCards.map((s) => (
          <div key={s.label} style={{ background: '#F5F4F0', borderRadius: 10, padding: '16px 18px' }}>
            <p style={{ fontSize: 12, color: '#9B9890', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontSize: 26, fontWeight: 600, color: '#2D5016' }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '2px solid #E8E6E0' }}>
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 18px', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: 14, fontWeight: 500, textTransform: 'capitalize',
              color: tab === t ? '#2D5016' : '#9B9890',
              borderBottom: tab === t ? '2px solid #2D5016' : '2px solid transparent',
              marginBottom: -2,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div>
          <h2 style={{ fontFamily: 'Playfair Display', fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
            Platform Overview
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: 12, fontSize: 15 }}>Recent Posts</h3>
              {posts.slice(0, 5).map((p) => (
                <div key={p.id} style={{ padding: '8px 0', borderBottom: '1px solid #E8E6E0', fontSize: 14 }}>
                  <p style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</p>
                  <p style={{ fontSize: 12, color: '#9B9890' }}>by {p.author ? p.author.name : 'Unknown'} &middot; {fmtDate(p.createdAt)}</p>
                </div>
              ))}
            </div>
            <div className="card">
              <h3 style={{ fontWeight: 600, marginBottom: 12, fontSize: 15 }}>Recent Users</h3>
              {users.slice(0, 5).map((u) => (
                <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '1px solid #E8E6E0' }}>
                  <div className="avatar" style={{ background: avatarColor(u.name), width: 28, height: 28, fontSize: 11 }}>{u.avatar}</div>
                  <div>
                    <p style={{ fontSize: 14, fontWeight: 500 }}>{u.name}</p>
                    <p style={{ fontSize: 12, color: '#9B9890' }}>{u.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Posts Tab */}
      {tab === 'posts' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {posts.length === 0 ? (
            <div className="empty"><h3>No posts found</h3></div>
          ) : (
            posts.map((p) => (
              <div key={p.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 4 }}>
                    <span className={p.status === 'published' ? 'badge badge-green' : 'badge badge-yellow'}>{p.status}</span>
                  </div>
                  <p style={{ fontWeight: 500, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.title}</p>
                  <p style={{ fontSize: 12, color: '#9B9890', marginTop: 2 }}>
                    by {p.author ? p.author.name : 'Unknown'} &middot; {fmtDate(p.createdAt)} &middot; {p.likes || 0} likes &middot; {p.views || 0} views
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => navigate('/post/' + p.id)}>View</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDeletePost(p.id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {users.length === 0 ? (
            <div className="empty"><h3>No users found</h3></div>
          ) : (
            users.map((u) => (
              <div key={u.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px' }}>
                <div className="avatar" style={{ background: avatarColor(u.name), fontSize: 12 }}>{u.avatar}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <p style={{ fontWeight: 500, fontSize: 14 }}>{u.name}</p>
                    {u.id === user.id && (
                      <span style={{ fontSize: 11, color: '#9B9890' }}>(you)</span>
                    )}
                    <span className={u.role === 'admin' ? 'badge badge-red' : 'badge badge-blue'}>{u.role}</span>
                  </div>
                  <p style={{ fontSize: 12, color: '#9B9890' }}>
                    {u.email} &middot; {u.postCount || 0} posts &middot; Joined {fmtDate(u.joinedAt)}
                  </p>
                </div>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={roleLoading === u.id}
                  onClick={() => handleRoleChange(u.id, u.role)}
                  style={{ flexShrink: 0 }}
                >
                  {roleLoading === u.id
                    ? 'Updating...'
                    : u.role === 'admin' ? 'Make User' : 'Make Admin'}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default AdminPage;
