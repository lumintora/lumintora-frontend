import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AppShell from '../../components/AppShell'
import Seo from '../../components/Seo'
import Markdown from '../../lib/markdown'
import { api } from '../../lib/api'
import { ArrowLeft, Eye, PenLine } from 'lucide-react'

export default function BlogEditor() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [tags, setTags] = useState('')
  const [content, setContent] = useState('')
  const [preview, setPreview] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (status) => {
    setErr('')
    if (!title.trim() || !content.trim()) { setErr('Title and content are required.'); return }
    setBusy(true)
    try {
      const tagList = tags.split(',').map(t => t.trim()).filter(Boolean).slice(0, 6)
      const res = await api.createBlog({ title, content, tags: tagList, status })
      navigate(status === 'draft' ? '/blog' : `/blog/${res.slug}`)
    } catch (e) { setErr(e.message); setBusy(false) }
  }

  return (
    <AppShell crumbs={[{ label: 'Blog', to: '/blog' }, { label: 'Write a post' }]}>
      <Seo title="Write a post — Lumintora Blog" description="Publish an engineering write-up." path="/blog/new" />
      <Link to="/blog" className="btn btn-ghost btn-sm" style={{ marginBottom: 18 }}><ArrowLeft size={14} /> Blog</Link>
      <div className="pagehead">
        <span className="eyebrow">New post</span>
        <h1>Write a post</h1>
        <p className="lede">Markdown supported — headings, <code>**bold**</code>, <code>`code`</code>, lists, links and ```code blocks```.</p>
      </div>

      {err && <div className="callout warn" style={{ marginBottom: 16 }}>{err}</div>}

      <div className="editor">
        <input className="editor-title" placeholder="Post title" value={title} maxLength={200} onChange={e => setTitle(e.target.value)} />
        <input className="editor-tags" placeholder="Tags, comma separated (e.g. system-design, go)" value={tags} onChange={e => setTags(e.target.value)} />

        <div className="editor-toolbar">
          <button className={`editor-tab ${!preview ? 'on' : ''}`} onClick={() => setPreview(false)}><PenLine size={13} /> Write</button>
          <button className={`editor-tab ${preview ? 'on' : ''}`} onClick={() => setPreview(true)}><Eye size={13} /> Preview</button>
        </div>

        {preview
          ? <div className="editor-preview reader"><Markdown text={content || '*Nothing to preview yet.*'} /></div>
          : <textarea className="editor-body" placeholder="Write your post in Markdown…" value={content} onChange={e => setContent(e.target.value)} />}

        <div className="editor-actions">
          <button className="btn btn-primary" disabled={busy} onClick={() => submit('published')}>{busy ? 'Publishing…' : 'Publish'}</button>
          <button className="btn btn-outline" disabled={busy} onClick={() => submit('draft')}>Save as draft</button>
        </div>
      </div>
    </AppShell>
  )
}
