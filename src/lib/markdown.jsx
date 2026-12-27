/* Minimal, safe Markdown renderer for user-written blog content.
 * Renders text as React elements (never dangerouslySetInnerHTML), so user input
 * cannot inject markup. Supports: # ## ### headings, fenced ```code```,
 * - / * and 1. lists, > quotes, --- rules, paragraphs, and inline **bold**,
 * *italic*, `code`, and [text](http…) links. */

function inline(text, keyBase) {
  const out = []
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\((https?:\/\/[^)\s]+)\))/g
  let last = 0, m, i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const tok = m[0]
    const k = `${keyBase}-${i++}`
    if (tok.startsWith('**')) out.push(<strong key={k}>{tok.slice(2, -2)}</strong>)
    else if (tok.startsWith('`')) out.push(<code key={k}>{tok.slice(1, -1)}</code>)
    else if (tok.startsWith('[')) {
      const mm = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(tok)
      out.push(<a key={k} href={mm[2]} target="_blank" rel="noopener noreferrer nofollow">{mm[1]}</a>)
    } else out.push(<em key={k}>{tok.slice(1, -1)}</em>)
    last = m.index + tok.length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export default function Markdown({ text }) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n')
  const blocks = []
  let i = 0

  while (i < lines.length) {
    let line = lines[i]

    // fenced code block
    if (line.trimStart().startsWith('```')) {
      const buf = []
      i++
      while (i < lines.length && !lines[i].trimStart().startsWith('```')) { buf.push(lines[i]); i++ }
      i++ // closing fence
      blocks.push(<pre className="md-pre" key={blocks.length}><code>{buf.join('\n')}</code></pre>)
      continue
    }
    // headings
    const h = /^(#{1,3})\s+(.*)$/.exec(line)
    if (h) {
      const lvl = h[1].length
      const Tag = lvl === 1 ? 'h2' : lvl === 2 ? 'h3' : 'h4'
      blocks.push(<Tag key={blocks.length}>{inline(h[2], `h${blocks.length}`)}</Tag>)
      i++; continue
    }
    // horizontal rule
    if (/^---+\s*$/.test(line)) { blocks.push(<hr className="md-hr" key={blocks.length} />); i++; continue }
    // blockquote
    if (/^>\s?/.test(line)) {
      const buf = []
      while (i < lines.length && /^>\s?/.test(lines[i])) { buf.push(lines[i].replace(/^>\s?/, '')); i++ }
      blocks.push(<blockquote className="md-quote" key={blocks.length}>{inline(buf.join(' '), `q${blocks.length}`)}</blockquote>)
      continue
    }
    // unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++ }
      blocks.push(<ul className="md-ul" key={blocks.length}>{items.map((t, j) => <li key={j}>{inline(t, `ul${blocks.length}-${j}`)}</li>)}</ul>)
      continue
    }
    // ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = []
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { items.push(lines[i].replace(/^\s*\d+\.\s+/, '')); i++ }
      blocks.push(<ol className="md-ol" key={blocks.length}>{items.map((t, j) => <li key={j}>{inline(t, `ol${blocks.length}-${j}`)}</li>)}</ol>)
      continue
    }
    // blank
    if (line.trim() === '') { i++; continue }
    // paragraph (gather until blank)
    const buf = []
    while (i < lines.length && lines[i].trim() !== '' && !/^(#{1,3}\s|```|>\s?|---+\s*$|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) {
      buf.push(lines[i]); i++
    }
    blocks.push(<p key={blocks.length}>{inline(buf.join(' '), `p${blocks.length}`)}</p>)
  }

  return <div className="md">{blocks}</div>
}
