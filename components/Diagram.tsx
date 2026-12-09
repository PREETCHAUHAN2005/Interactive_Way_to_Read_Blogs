export function Diagram() {
  return <figure className="diagram"><svg viewBox="0 0 440 260" role="img" aria-labelledby="diagram-title">
    <title id="diagram-title">An observation and an assumption feed one small experiment.</title>
    <defs><pattern id="grid" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#7c897b" opacity=".32"/></pattern></defs>
    <rect width="440" height="260" rx="16" fill="url(#grid)"/>
    <g fill="none" stroke="#8d9b8d" strokeWidth="1.8"><path d="M102 67H177Q197 67 197 87V109Q197 129 216 129H249"/><path d="M102 191H177Q197 191 197 171V149Q197 129 216 129"/><path d="m239 123 10 6-10 6"/></g>
    <g stroke="#f6b194" fill="#34332c" strokeWidth="2"><circle cx="80" cy="67" r="21"/><circle cx="80" cy="67" r="7" fill="#ffb297"/><path d="m80 164 27 27-27 27-27-27z" strokeDasharray="4 3"/></g>
    <g transform="translate(260 84)"><rect x="8" y="-6" width="104" height="87" rx="5" fill="#35433a" stroke="#9aac98"/><rect width="104" height="87" rx="5" fill="#e9e5cf"/><path d="M19 24h16m-8-8v16" stroke="#925338" strokeWidth="2"/><path d="M19 48h65M19 58h45M19 68h54" stroke="#88917e" strokeWidth="2"/></g>
    <g fontFamily="ui-monospace,monospace" fill="#e2dfce" fontSize="13" textAnchor="middle"><text x="80" y="111">Observation</text><text x="80" y="243">Assumption</text><text x="317" y="201">Experiment</text></g>
  </svg><figcaption>From field notes to a testable plan</figcaption></figure>;
}
