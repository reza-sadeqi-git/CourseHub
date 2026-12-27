import { useEffect, useRef, useState } from 'react'

const normalize = (value) =>
  String(value ?? '')
    .trim()
    .toLowerCase()

export default function SearchBar({
  courses = [],
  instructors = [],
  categories = [],
  onSearch,
  onCourseSelect,
  onCategorySelect,
  initialQuery = '',
}) {
  const [query, setQuery] = useState(initialQuery)
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery)
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef(null)

  // Follow a new initialQuery, e.g. after browser Back/Forward.
  useEffect(() => {
    setQuery(initialQuery)
    setIsOpen(false)
  }, [initialQuery])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!rootRef.current.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  const term = normalize(debouncedQuery)
  const matches = (value) => normalize(value).includes(term)

  const courseResults = term
    ? courses.filter((course) => {
        const instructor = instructors.find((i) => i.id === course.instructorId)
        const category = categories.find((c) => c.id === course.categoryId)
        return (
          matches(course.title) ||
          matches(`${instructor?.firstName ?? ''} ${instructor?.lastName ?? ''}`) ||
          matches(category?.name)
        )
      })
    : []
  const categoryResults = term ? categories.filter((c) => matches(c.name)) : []
  const showList = isOpen && normalize(query) !== '' && term !== ''

  const select = (callback, value) => {
    setIsOpen(false)
    callback?.(value)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    select(onSearch, query.trim())
  }

  return (
    <div
      className="ch-search"
      ref={rootRef}
      onBlur={(event) => {
        const next = event.relatedTarget
        if (next && !event.currentTarget.contains(next)) setIsOpen(false)
      }}
    >
      <form className="ch-search-form" role="search" onSubmit={handleSubmit}>
        <input
          type="search"
          className="form-control ch-search-input"
          placeholder="Search by course, instructor or category"
          aria-label="Search courses"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
        />
        <button type="submit" className="ch-btn-primary">
          Search
        </button>
      </form>
      {showList && (
        <div className="ch-suggestions">
          {categoryResults.map((category) => (
            <button
              type="button"
              key={category.id}
              className="ch-menu-item"
              onClick={() => select(onCategorySelect, category)}
            >
              {category.name}
              <span className="ch-suggestion-meta">Category</span>
            </button>
          ))}
          {courseResults.map((course) => (
            <button
              type="button"
              key={course.id}
              className="ch-menu-item"
              onClick={() => select(onCourseSelect, course)}
            >
              {course.title}
              <span className="ch-suggestion-meta">Course</span>
            </button>
          ))}
          {categoryResults.length + courseResults.length === 0 && (
            <p className="ch-empty" role="status">
              No results found.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
