import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../lib/api'
import Markdown from '../../lib/markdown'
import { fmtDate } from './Blog'
import { ArrowLeft, Eye, Trash2 } from 'lucide-react'

export default function BlogView() {
  const { slug } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => { setErr(''); api.getBlog(slug).then(setPost).catch(e => setErr(e.message)) }, [slug])

  const del = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return
    try { await api.deleteBlog(slug); navigate('/blog') } catch (e) { alert(e.message) }
  }

  if (err) return (
    <AppShell crumbs={[{ label: 'Blog', to: '/blog' }]}>
      <div className="callout warn">{err}</div>
      <Link to="/blog" className="btn btn-outline btn-sm" style={{ marginTop: 16 }}><ArrowLeft size={14} /> Back to blog</Link>
    </AppShell>
  )
  if (!post) return <AppShell crumbs={[{ label: 'Blog', to: '/blog' }]}><div className="muted-note">Loading…</div></AppShell>

  const mine = user && post.author_id && user.id === post.author_id
  const initial = (post.author_name?.[0] || 'U').toUpperCase()

  return (
    <AppShell crumbs={[{ label: 'Blog', to: '/blog' }, { label: post.title }]}>
      <Seo title={`${post.title} — Lumintora Blog`} description={post.excerpt} path={`/blog/${post.slug}`} type="article" />
      <Link to="/blog" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}><ArrowLeft size={14} /> Blog</Link>
      <article className="reader">
        <h1 style={{ fontSize: 'clamp(26px,3.4vw,38px)', letterSpacing: '-0.03em', margin: '6px 0 16px', lineHeight: 1.1 }}>{post.title}</h1>
        <div className="blog-byline">
          <span className="avatar-sm" style={post.author_avatar ? { backgroundImage: `url(${post.author_avatar})` } : {}}>{!post.author_avatar && initial}</span>
          <div className="blog-byline-meta">
            <b>{post.author_name}{post.author_username ? ` · @${post.author_username}` : ''}</b>
            <small>{fmtDate(post.published_at || post.created_at)} · <Eye size={11} style={{ verticalAlign: -1 }} /> {post.views} views</small>
          </div>
          {mine && <button className="btn btn-ghost btn-sm" onClick={del} style={{ marginLeft: 'auto', color: 'var(--rose)' }}><Trash2 size={14} /> Delete</button>}
        </div>
        {post.tags?.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '14px 0 4px' }}>
            {post.tags.map(t => <span key={t} className="chip accent">{t}</span>)}
          </div>
        )}
        <hr className="divider" style={{ margin: '18px 0 26px' }} />
        <Markdown text={post.content} />
      </article>
    </AppShell>
  )
}
