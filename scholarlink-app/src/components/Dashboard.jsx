import React, { useState } from 'react'
import ScholarshipEligibilityAlerts from './ScholarshipEligibilityAlerts.jsx'
import '../styles/Dashboard.css'

function toLocalDate(value) {
  if (!value) return null

  const datePart = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value))
  const date = datePart
    ? new Date(Number(datePart[1]), Number(datePart[2]) - 1, Number(datePart[3]))
    : new Date(value)

  if (Number.isNaN(date.getTime())) return null
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function getDateKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function ScholarshipCalendar({ scholarships }) {
  const [shownMonth, setShownMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), today.getDate())
  })

  const deadlinesByDate = scholarships.reduce((dates, scholarship) => {
    const deadline = toLocalDate(scholarship.deadline)
    if (!deadline) return dates

    const key = getDateKey(deadline)
    dates[key] = [...(dates[key] || []), scholarship]
    return dates
  }, {})

  const firstDay = new Date(shownMonth.getFullYear(), shownMonth.getMonth(), 1).getDay()
  const days = Array.from({ length: 42 }, (_, index) => (
    new Date(shownMonth.getFullYear(), shownMonth.getMonth(), index - firstDay + 1)
  ))
  const selectedDeadlines = deadlinesByDate[getDateKey(selectedDate)] || []

  function changeMonth(offset) {
    const nextMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + offset, 1)
    setShownMonth(nextMonth)
    setSelectedDate(nextMonth)
  }

  function selectDate(date) {
    setSelectedDate(date)
    setShownMonth(new Date(date.getFullYear(), date.getMonth(), 1))
  }

  return (
    <article className="dashboard-panel dashboard-calendar-panel">
      <div className="dashboard-panel-heading">
        <div>
          <p className="dashboard-eyebrow">KEEP ON TRACK</p>
          <h2>Scholarship calendar</h2>
        </div>
        <div className="dashboard-calendar-controls">
          <button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)}>‹</button>
          <button type="button" aria-label="Next month" onClick={() => changeMonth(1)}>›</button>
        </div>
      </div>

      <div className="dashboard-calendar-month" aria-live="polite">
        {shownMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
      </div>
      <div className="dashboard-calendar-grid" role="grid" aria-label="Scholarship deadlines calendar">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <span className="dashboard-calendar-weekday" role="columnheader" key={day}>{day}</span>
        ))}
        {days.map((date) => {
          const dateKey = getDateKey(date)
          const hasDeadline = Boolean(deadlinesByDate[dateKey]?.length)
          const isSelected = dateKey === getDateKey(selectedDate)
          const isCurrentMonth = date.getMonth() === shownMonth.getMonth()
          const isToday = dateKey === getDateKey(new Date())

          return (
            <button
              type="button"
              role="gridcell"
              key={dateKey}
              className={[
                'dashboard-calendar-day',
                isCurrentMonth ? '' : 'is-outside-month',
                isSelected ? 'is-selected' : '',
                isToday ? 'is-today' : '',
                hasDeadline ? 'has-deadline' : '',
              ].filter(Boolean).join(' ')}
              aria-label={`${date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}${hasDeadline ? `, ${deadlinesByDate[dateKey].length} scholarship deadline${deadlinesByDate[dateKey].length === 1 ? '' : 's'}` : ''}`}
              aria-pressed={isSelected}
              onClick={() => selectDate(date)}
            >
              {date.getDate()}
              {hasDeadline && <span className="dashboard-calendar-dot" aria-hidden="true" />}
            </button>
          )
        })}
      </div>

      <div className="dashboard-calendar-events">
        <strong>
          {selectedDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          {selectedDeadlines.length > 0 ? ' deadlines' : ''}
        </strong>
        {selectedDeadlines.length === 0 ? (
          <p>No scholarship deadlines on this day.</p>
        ) : (
          selectedDeadlines.map((scholarship) => (
            <p className="dashboard-calendar-event" key={scholarship.id}>
              <span aria-hidden="true">•</span> {scholarship.name}
            </p>
          ))
        )}
      </div>
    </article>
  )
}

export default function Dashboard({
  profile,
  scholarships,
  savedScholarships,
  grades,
  eligibleScholarships,
  average,
  onToggleSavedScholarship,
  onNavigate,
}) {
  const today = new Date()
  const upcomingDeadlines = scholarships.filter((scholarship) => {
    const deadlineDate = toLocalDate(scholarship.deadline)
    if (!deadlineDate) return false
    const diffDays = (deadlineDate - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / (1000 * 3600 * 24)
    return diffDays >= 0 && diffDays <= 30
  }).sort((a, b) => toLocalDate(a.deadline) - toLocalDate(b.deadline))

  const firstName = profile.name ? profile.name.split(' ')[0] : 'Student'

  return (
    <section className="student-dashboard" aria-label="Student dashboard">
      <div className="dashboard-hero">
        <div>
          <p className="dashboard-eyebrow">STUDENT OVERVIEW</p>
          <h1>Good {today.getHours() < 12 ? 'morning' : today.getHours() < 18 ? 'afternoon' : 'evening'}, {firstName}</h1>
          <p>Track your progress and find scholarships that fit your goals.</p>
        </div>
        <button type="button" className="dashboard-primary-action" onClick={() => onNavigate('directory')}>
          Explore scholarships
        </button>
      </div>

      <div className="dashboard-feature-grid">
        <article className="dashboard-panel dashboard-average-panel">
          <div className="dashboard-panel-heading">
            <div>
              <p className="dashboard-eyebrow">GRADE TRACKER</p>
              <h2>Your academic average</h2>
            </div>
            <button type="button" onClick={() => onNavigate('grades')}>Update grades</button>
          </div>
          <div className="dashboard-average-content">
            <div
              className="dashboard-average-ring"
              style={{ '--average-progress': `${Math.min(average || 0, 100) * 3.6}deg` }}
              aria-label={average === null ? 'No grades entered' : `Average: ${Math.round(average)}`}
            >
              <div className="dashboard-average-ring-inner">
                <strong>{average === null ? '—' : Math.round(average)}</strong>
                <span>Average</span>
              </div>
            </div>
            <div className="dashboard-average-copy">
              <strong>{average === null ? 'Your grades, at a glance' : `${grades.length} grade${grades.length === 1 ? '' : 's'} tracked`}</strong>
              <p>
                {average === null
                  ? 'Add grades to calculate your overall average and find matching scholarships.'
                  : 'Your average updates automatically whenever you add or remove a grade.'}
              </p>
              <span className="dashboard-average-match">
                {average === null
                  ? 'No grades entered yet'
                  : `${eligibleScholarships.length} scholarship${eligibleScholarships.length === 1 ? '' : 's'} match your average`}
              </span>
            </div>
          </div>
        </article>

        <ScholarshipCalendar scholarships={scholarships} />
      </div>

      <ScholarshipEligibilityAlerts
        average={average}
        scholarships={eligibleScholarships}
        savedScholarships={savedScholarships}
        onToggleSavedScholarship={onToggleSavedScholarship}
      />

      <div className="dashboard-kpi-grid">
        <article className="dashboard-kpi-card">
          <span className="dashboard-kpi-icon" aria-hidden="true">S</span>
          <div>
            <p>Available scholarships</p>
            <strong>{scholarships.length}</strong>
            <small>Opportunities to explore</small>
          </div>
        </article>
        <article className="dashboard-kpi-card">
          <span className="dashboard-kpi-icon" aria-hidden="true">★</span>
          <div>
            <p>Saved scholarships</p>
            <strong>{savedScholarships.length}</strong>
            <small>Your shortlisted options</small>
          </div>
        </article>
      </div>

      <div className="dashboard-content-grid">
        <article className="dashboard-panel dashboard-deadlines">
          <div className="dashboard-panel-heading">
            <div>
              <p className="dashboard-eyebrow">NEXT 30 DAYS</p>
              <h2>Upcoming deadlines</h2>
            </div>
            <button type="button" onClick={() => onNavigate('notifier')}>View all</button>
          </div>
          <div className="dashboard-deadline-list">
            {upcomingDeadlines.length === 0 ? (
              <div className="dashboard-empty">
                <span aria-hidden="true">○</span>
                <p>No deadlines are coming up soon.</p>
              </div>
            ) : (
              upcomingDeadlines.slice(0, 4).map((scholarship) => {
                const deadlineDate = toLocalDate(scholarship.deadline)
                const daysLeft = Math.ceil((deadlineDate - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / (1000 * 3600 * 24))
                return (
                  <button type="button" className="dashboard-deadline-row" key={scholarship.id} onClick={() => onNavigate('directory')}>
                    <span className="dashboard-date">
                      <strong>{deadlineDate.getDate()}</strong>
                      <small>{deadlineDate.toLocaleDateString(undefined, { month: 'short' })}</small>
                    </span>
                    <span className="dashboard-deadline-copy">
                      <strong>{scholarship.name}</strong>
                      <small>{daysLeft === 0 ? 'Due today' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining`}</small>
                    </span>
                    <span className="dashboard-row-arrow" aria-hidden="true">›</span>
                  </button>
                )
              })
            )}
          </div>
        </article>

      </div>

      <div className="dashboard-bottom-grid">
        <article className="dashboard-panel dashboard-saved">
          <div className="dashboard-panel-heading">
            <div>
              <p className="dashboard-eyebrow">SHORTLIST</p>
              <h2>Saved scholarships</h2>
            </div>
            <button type="button" onClick={() => onNavigate('saved')}>View all</button>
          </div>
          {savedScholarships.length === 0 ? (
            <div className="dashboard-empty dashboard-empty-inline">
              <span aria-hidden="true">☆</span>
              <p>Save scholarships to keep them organized here.</p>
            </div>
          ) : (
            <div className="dashboard-saved-list">
              {savedScholarships.slice(0, 3).map((scholarship) => (
                <button type="button" key={scholarship.id} onClick={() => onNavigate('saved')}>
                  <span className="dashboard-saved-mark" aria-hidden="true">S</span>
                  <span>
                    <strong>{scholarship.name}</strong>
                    <small>{scholarship.applicationStatus || 'Interested'}</small>
                  </span>
                  <span className="dashboard-row-arrow" aria-hidden="true">›</span>
                </button>
              ))}
            </div>
          )}
        </article>

        <article className="dashboard-panel dashboard-quick">
          <div className="dashboard-panel-heading">
            <div>
              <p className="dashboard-eyebrow">SHORTCUTS</p>
              <h2>Quick actions</h2>
            </div>
          </div>
          <div className="dashboard-action-grid">
            <button type="button" onClick={() => onNavigate('grades')}><span aria-hidden="true">A+</span><strong>Grade tracker</strong></button>
            <button type="button" onClick={() => onNavigate('pathfinder')}><span aria-hidden="true">⌁</span><strong>Find a path</strong></button>
            <button type="button" onClick={() => onNavigate('profile')}><span aria-hidden="true">●</span><strong>Update profile</strong></button>
          </div>
        </article>
      </div>
    </section>
  )
}
