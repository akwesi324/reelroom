import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="wrap page">
      <h1 style={{ fontSize: 64 }}>We could not find that</h1>
      <p className="lead">The film or page may have moved.</p>
      <div className="empty"><Link className="btn" href="/">Browse films</Link></div>
    </main>
  );
}
