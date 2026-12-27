import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import { useAuth } from '../../hooks/useAuth'
import { api } from '../../lib/api'
import { PenLine, Eye } from 'lucide-react'

export function fmtDate(iso) {
  if (!iso) return ''
  try { return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) } catch { return '' }
}

function PostCard({ p }) {
  return (
    <Link to={`/blog/${p.slug}`} className="card hover blog-card">
      <h3>{p.title}</h3>
      <p className="blog-excerpt">{p.excerpt}</p>
      <div className="blog-meta">
        <span className="blog-author">{p.author_name}{p.author_username ? ` · @${p.author_username}` : ''}</span>
        <span>·</span>
        <span>{fmtDate(p.published_at || p.created_at)}</span>
        <span className="blog-views"><Eye size={12} /> {p.views}</span>
        {p.status === 'draft' && <span className="chip amber" style={{ marginLeft: 'auto' }}>Draft</span>}
      </div>
      {p.tags?.length > 0 && <div className="blog-tags">{p.tags.slice(0, 4).map(t => <span key={t} className="chip">{t}</span>)}</div>}
    </Link>
  )
}

export default function Blog() {
  const { user } = useAuth()
  const [tab, setTab] = useState('all')
  const [posts, setPosts] = useState(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    setPosts(null); setErr('')
    const load = tab === 'mine' ? api.myBlog() : api.listBlog()
    load.then(r => setPosts(r.posts || [])).catch(e => setErr(e.message))
  }, [tab])

  return (
    <AppShell crumbs={[{ label: 'Blog' }]}>
      <Seo
        title="Blog — engineering write-ups by the community | Lumintora"
        description="Read and publish engineering blog posts — system design, LLD, AI/ML and interview experiences. Every profile can write and publish, free."
        path="/blog"
      />
      <div className="pagehead">
        <span className="eyebrow">Community Blog</span>
        <h1>Engineering write-ups</h1>
        <p className="lede">Read what the community is building and learning — and publish your own. Every profile can write and publish, completely free.</p>
        <div className="blog-actions">
          {user
            ? <Link to="/blog/new" className="btn btn-primary"><PenLine size={15} /> Write a post</Link>
            : <Link to="/register" className="btn btn-primary"><PenLine size={15} /> Sign up to write</Link>}
          {user && (
            <div className="seg">
              <button className={tab === 'all' ? 'on' : ''} onClick={() => setTab('all')}>All posts</button>
              <button className={tab === 'mine' ? 'on' : ''} onClick={() => setTab('mine')}>My posts</button>
            </div>
          )}
        </div>
      </div>

      {err && <div className="callout warn">{err}</div>}
      {posts === null && !err && <div className="muted-note">Loading…</div>}
      {posts && posts.length === 0 && (
        <div className="empty-note">{tab === 'mine' ? "You haven't written a post yet — share something you've learned." : 'No posts yet — be the first to publish.'}</div>
      )}
      {posts && posts.length > 0 && <div className="blog-list">{posts.map(p => <PostCard key={p.id} p={p} />)}</div>}
    </AppShell>
  )
}
