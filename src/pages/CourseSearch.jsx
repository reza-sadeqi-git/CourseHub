import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import SearchBar from '../components/common/SearchBar.jsx'
import CheckGroup from '../components/search/CheckGroup.jsx'
import CourseCard from '../components/search/CourseCard.jsx'
import PriceRange from '../components/search/PriceRange.jsx'
import {
  LEVELS,
  PAGE_SIZE,
  SORTS,
  fullName,
  getResults,
  loadData,
  readFilters,
} from '../utils/courseSearch.js'
import { format } from '../utils/pricing.js'
import './CourseSearch.css'

export default function CourseSearch() {
  const [data] = useState(loadData)
  const [params, setParams] = useSearchParams()
  const [draft, setDraft] = useState(null) // slider position before the URL catches up
  const [panelOpen, setPanelOpen] = useState(false)
  const isDragging = useRef(false)
  const resultsRef = useRef(null)
  const navigate = useNavigate()

  const filters = readFilters(params, data)
  const results = data.courses ? getResults(data, filters) : []
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE))
  const page = Math.min(filters.page, totalPages)
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const { bounds } = data

  useEffect(() => setDraft(null), [params])

  // Correct an invalid or out-of-range page number without adding a history entry.
  useEffect(() => {
    const raw = params.get('page')
    if (!data.courses || raw === null || raw === String(page)) return
    const next = new URLSearchParams(params)
    next.set('page', page)
    setParams(next, { replace: true })
  }, [data, params, page, setParams])

  // Applies one change, keeping all other parameters. Any change but paging returns to page 1.
  const update = (changes, { replace = false } = {}) => {
    const next = new URLSearchParams(params)
    next.delete('page')
    for (const [name, value] of Object.entries(changes)) {
      next.delete(name)
      for (const item of [value].flat()) {
        if (item !== null && item !== '') next.append(name, item)
      }
    }
    if (next.toString() !== params.toString()) setParams(next, { replace })
  }

  const toggle = (name, value) => {
    const current = filters[name]
    update({
      [name]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value],
    })
  }

  // One history entry per drag: push on the first movement, then replace.
  const changePrice = (min, max) => {
    setDraft({ min, max })
    update(
      { minPrice: min > bounds.min ? min : null, maxPrice: max < bounds.max ? max : null },
      { replace: isDragging.current },
    )
    isDragging.current = true
  }

  const goToPage = (number) => {
    update({ page: number })
    resultsRef.current?.scrollIntoView({ block: 'start' })
  }

  const instructorName = (id) =>
    fullName(data.instructors.find((i) => i.id === id)) || 'Unnamed instructor'

  const chips = [
    filters.search && {
      label: `Search: ${filters.search}`,
      remove: () => update({ search: null }),
    },
    filters.category && {
      label: `Category: ${filters.category.name}`,
      remove: () => update({ category: null }),
    },
    filters.minPrice > bounds.min && {
      label: `Min price: ${format(filters.minPrice)}`,
      remove: () => update({ minPrice: null }),
    },
    filters.maxPrice < bounds.max && {
      label: `Max price: ${format(filters.maxPrice)}`,
      remove: () => update({ maxPrice: null }),
    },
    ...['instructor', 'level', 'language'].flatMap((name) =>
      filters[name].map((value) => ({
        label: name === 'instructor' ? instructorName(value) : value,
        remove: () => toggle(name, value),
      })),
    ),
  ].filter(Boolean)

  const canClear = [...params.keys()].length > 0

  return (
    <div className="container cs-page">
      <h1 className="h3 mb-3">Course Search</h1>

      {/* The key resets unsubmitted text after a category is chosen or removed. */}
      <SearchBar
        key={filters.category?.id ?? 'all'}
        courses={data.courses ?? []}
        instructors={data.instructors}
        categories={data.categories}
        initialQuery={filters.search}
        onSearch={(query) => update({ search: query })}
        onCategorySelect={(category) => update({ category: category.name })}
        onCourseSelect={(course) => navigate(`/courses/${encodeURIComponent(course.id)}`)}
      />

      {!data.courses ? (
        <div className="alert alert-danger mt-3" role="alert">
          Courses could not be loaded. Your saved data has not been changed.
        </div>
      ) : (
        <>
          {data.partialFailure && (
            <div className="alert alert-warning mt-3" role="alert">
              Some course information could not be loaded.
            </div>
          )}

          <div className="cs-toolbar" ref={resultsRef}>
            <p className="m-0" role="status">
              {results.length} {results.length === 1 ? 'course' : 'courses'} found
            </p>
            <button
              type="button"
              className="btn btn-outline-secondary cs-toggle"
              aria-expanded={panelOpen}
              aria-controls="cs-filters"
              onClick={() => setPanelOpen((open) => !open)}
            >
              {panelOpen ? 'Hide filters' : 'Show filters'}
            </button>
            <label className="d-flex align-items-center gap-2 ms-auto">
              <span className="text-nowrap">Sort by</span>
              <select
                className="form-select"
                value={filters.sort}
                onChange={(e) =>
                  update({ sort: e.target.value === 'relevant' ? null : e.target.value })
                }
              >
                {Object.entries(SORTS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {canClear && (
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              {chips.map(({ label, remove }) => (
                <button
                  type="button"
                  className="cs-chip"
                  key={label}
                  aria-label={`Remove filter: ${label}`}
                  onClick={remove}
                >
                  {label} <span aria-hidden="true">×</span>
                </button>
              ))}
              <button type="button" className="btn btn-link" onClick={() => setParams({})}>
                Clear All
              </button>
            </div>
          )}

          <div className="cs-layout">
            <aside
              id="cs-filters"
              className={`cs-filters${panelOpen ? ' cs-open-panel' : ''}`}
              aria-label="Filters"
            >
              <PriceRange
                bounds={bounds}
                min={draft?.min ?? filters.minPrice}
                max={draft?.max ?? filters.maxPrice}
                onChange={changePrice}
                onCommit={() => {
                  isDragging.current = false
                }}
              />
              <CheckGroup
                title="Instructor"
                name="instructor"
                selected={filters.instructor}
                onToggle={toggle}
                options={data.instructors.map((i) => ({
                  value: i.id,
                  label: instructorName(i.id),
                }))}
              />
              <CheckGroup
                title="Level"
                name="level"
                selected={filters.level}
                onToggle={toggle}
                options={LEVELS.map((value) => ({ value, label: value }))}
              />
              <CheckGroup
                title="Language"
                name="language"
                selected={filters.language}
                onToggle={toggle}
                options={data.languages.map((value) => ({ value, label: value }))}
              />
            </aside>

            <div>
              {results.length === 0 ? (
                <div className="text-center py-5">
                  <p className="cs-muted">No courses match your search and filters.</p>
                  {canClear && (
                    <button type="button" className="ch-btn-primary" onClick={() => setParams({})}>
                      Clear All
                    </button>
                  )}
                </div>
              ) : (
                <>
                  <div className="cs-grid">
                    {visible.map((course) => (
                      <CourseCard key={course.id} course={course} data={data} />
                    ))}
                  </div>
                  <nav aria-label="Pagination">
                    <ul className="pagination flex-wrap justify-content-center mt-4">
                      {[
                        { label: 'Previous', to: page - 1, disabled: page === 1 },
                        ...Array.from({ length: totalPages }, (_, i) => ({
                          label: i + 1,
                          to: i + 1,
                        })),
                        { label: 'Next', to: page + 1, disabled: page === totalPages },
                      ].map(({ label, to, disabled }) => (
                        <li
                          key={label}
                          className={`page-item${label === page ? ' active' : ''}${disabled ? ' disabled' : ''}`}
                        >
                          <button
                            type="button"
                            className="page-link"
                            disabled={disabled}
                            aria-current={label === page ? 'page' : undefined}
                            onClick={() => goToPage(to)}
                          >
                            {label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
