export default function Footer({ onNavigate }) {
  return (
    <footer className="ch-footer">
      <div className="container ch-footer-grid">
        <p>CourseHub helps you discover and reserve educational courses.</p>
        <nav className="ch-footer-links" aria-label="Footer">
          <button type="button" className="ch-link" onClick={() => onNavigate?.('home')}>
            Home
          </button>
          <button type="button" className="ch-link" onClick={() => onNavigate?.('courses')}>
            Course Search
          </button>
        </nav>
        <p>© {new Date().getFullYear()} CourseHub. All rights reserved.</p>
      </div>
    </footer>
  )
}
