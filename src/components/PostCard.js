import React from 'react';
import { useNavigate } from 'react-router-dom';

const avatarColor = (s) => {
  const colors = ['#2D5016', '#1A5276', '#7D6608', '#6C3483', '#1A5E30', '#922B21'];
  return colors[((s || 'A').charCodeAt(0)) % colors.length];
};

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const PostCard = ({ post, compact }) => {
  const navigate = useNavigate();
  const isCompact = compact || false;

  const tags = (post.tags || '').split(',').filter((t) => t.trim() !== '').slice(0, 3);
  const authorName = post.author ? post.author.name : 'Unknown';
  const authorAvatar = post.author ? post.author.avatar : 'U';

  const handleClick = () => {
    navigate('/post/' + post.id);
  };

  const handleMouseEnter = (e) => {
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,.1)';
    e.currentTarget.style.transform = 'translateY(-1px)';
  };

  const handleMouseLeave = (e) => {
    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,.08)';
    e.currentTarget.style.transform = 'none';
  };

  return (
    <div
      className="card"
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        cursor: 'pointer',
        transition: 'box-shadow .2s, transform .2s',
        padding: isCompact ? '18px' : '24px',
      }}
    >
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        {tags.map((t) => (
          <span key={t} className="tag">
            {t.trim()}
          </span>
        ))}
      </div>

      <h2
        style={{
          fontFamily: 'Playfair Display',
          fontSize: isCompact ? 17 : 20,
          fontWeight: 700,
          lineHeight: 1.35,
          marginBottom: 8,
          color: '#1A1916',
        }}
      >
        {post.title}
      </h2>

      <p
        style={{
          color: '#6B6860',
          fontSize: 14,
          lineHeight: 1.6,
          marginBottom: 14,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {post.excerpt}
      </p>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            className="avatar"
            style={{
              background: avatarColor(authorName),
              width: 28,
              height: 28,
              fontSize: 11,
            }}
          >
            {authorAvatar}
          </div>
          <span style={{ fontSize: 13, color: '#6B6860' }}>{authorName}</span>
          <span style={{ color: '#D4D0C8', fontSize: 12 }}>·</span>
          <span style={{ fontSize: 13, color: '#9B9890' }}>
            {fmtDate(post.createdAt)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 13, color: '#9B9890' }}>
            {post.likes || 0} likes
          </span>
          <span style={{ fontSize: 13, color: '#9B9890' }}>
            {post.views || 0} views
          </span>
        </div>
      </div>
    </div>
  );
};

export default PostCard;