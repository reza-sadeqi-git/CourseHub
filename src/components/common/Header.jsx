import { useEffect, useRef, useState } from 'react'

export default function Header({ currentUser = null, onNavigate, onLogout, activePage }) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)

  // Close on outside click. Escape intentionally does nothing.
  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event) => {
      const inside = [menuRef, toggleRef].some((ref) => ref.current.contains(event.target))
      if (!inside) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  const go = (page) => {
    setIsOpen(false)
    onNavigate?.(page)
  }

  const item = (page, label) => (
    <button
      type="button"
      className={`ch-menu-item${activePage === page ? ' ch-active' : ''}`}
      aria-current={activePage === page ? 'page' : undefined}
      onClick={() => go(page)}
    >
      {label}
    </button>
  )

  const fullName =
    [currentUser?.firstName, currentUser?.lastName].filter(Boolean).join(' ') || 'User'

  return (
    <header className="ch-header">
      <div className="container ch-header-bar">
        <button type="button" className="ch-logo" onClick={() => go('home')}>
          CourseHub
        </button>
        <button
          type="button"
          className="ch-hamburger"
          ref={toggleRef}
          aria-label="Menu"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          ☰
        </button>
      </div>
      <nav className={`ch-menu${isOpen ? ' ch-open' : ''}`} ref={menuRef} aria-label="Main">
        {item('home', 'Home')}
        {item('courses', 'Course Search')}
        {currentUser ? (
          <>
            <div className="ch-menu-user">{fullName}</div>
            {item('profile', 'Profile')}
            <button
              type="button"
              className="ch-menu-item"
              onClick={() => {
                setIsOpen(false)
                onLogout?.()
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            {item('login', 'Login')}
            {item('signup', 'Sign Up')}
          </>
        )}
      </nav>
    </header>
  )
}
