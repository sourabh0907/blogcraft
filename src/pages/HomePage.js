import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPosts } from '../api/api';
import PostCard from '../components/PostCard';

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getPosts()
      .then((r) => setPosts(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: '#9B9890' }}>
        Loading...
      </div>
    );
  }

  const featured = posts[0];
  const rest = posts.slice(1);

  const handleFeaturedClick = () => {
    if (featured) {
      navigate('/post/' + featured.id);
    }
  };

  const featuredTags = featured
    ? (featured.tags || '').split(',').filter(Boolean).slice(0, 2)
    : [];

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      {featured && (
        <div
          className="card"
          onClick={handleFeaturedClick}
          style={{
            marginBottom: 32,
            cursor: 'pointer',
            background: 'linear-gradient(135deg,#EEF4E8 0%,#fff 60%)',
          }}
        >
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <span className="badge badge-green">Featured</span>
            {featuredTags.map((t) => (
              <span key={t} className="tag">
                {t.trim()}
              </span>
            ))}
          </div>

          <h1
            style={{
              fontFamily: 'Playfair Display',
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 1.3,
              marginBottom: 12,
            }}
          >
            {featured.title}
          </h1>

          <p
            style={{
              color: '#6B6860',
              fontSize: 15,
              lineHeight: 1.7,
              maxWidth: 680,
              marginBottom: 18,
            }}
          >
            {featured.excerpt}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div>
              <p style={{ fontWeight: 500, fontSize: 14 }}>
                {featured.author ? featured.author.name : 'Unknown'}
              </p>
              <p style={{ fontSize: 13, color: '#9B9890' }}>
                {new Date(featured.createdAt).toLocaleDateString()} &middot;{' '}
                {featured.views} views
              </p>
            </div>
            <button
              className="btn btn-primary"
              style={{ marginLeft: 'auto' }}
            >
              Read article
            </button>
          </div>
        </div>
      )}

      {rest.length > 0 ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))',
            gap: 20,
          }}
        >
          {rest.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>No more posts</h3>
          <p>Be the first to write something!</p>
        </div>
      )}
    </div>
  );
};

export default HomePage;