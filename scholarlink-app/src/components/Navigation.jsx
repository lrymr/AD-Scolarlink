
import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import '../styles/Navigation.css'

const navIcons = {
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </>
  ),
  directory: (
    <>
      <path d="m3 8 9-4 9 4-9 4-9-4Z" />
      <path d="M6 10v5c3.5 2.7 8.5 2.7 12 0v-5" />
    </>
  ),
  notifier: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  inbox: <><path d="M4 4h16v16H4z" /><path d="M4 14h4l2 3h4l2-3h4" /><path d="M12 4v7m-3-3 3 3 3-3" /></>,
  grades: <><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4" /></>,
  pathfinder: <><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18c2-7 6-10 8-12M6 16l12-10" /></>,
  saved: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
  checklist: <><path d="m4 7 1.5 1.5L8 6M11 7h9M4 13l1.5 1.5L8 12M11 13h9M4 19l1.5 1.5L8 18M11 19h9" /></>,
  notifications: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  announcements: <><path d="m3 11 17-5v12L3 13v-2Z" /><path d="M7 14.2 9 20h4l-2.2-4.9" /></>,
  profile: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
}

function StudentNavIcon({ name }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {navIcons[name]}
    </svg>
  )
}

export default function Navigation({
  currentSection,
  setCurrentSection,
  notificationCount = 0,
  inboxCount = 0,
  collapsed,
  onToggleCollapsed,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'directory', label: 'Directory' },
    { id: 'notifier', label: 'Notifier', notificationCount },
    { id: 'grades', label: 'Grade Tracker' },
    { id: 'pathfinder', label: 'PathFinder' },
    { id: 'saved', label: 'Saved Scholarships' },
    { id: 'checklist', label: 'Checklist' },
    { id: 'notifications', label: 'Inbox', icon: 'inbox', notificationCount: inboxCount },
    { id: 'announcements', label: 'Announcements' },
    { id: 'profile', label: 'Profile' },
  ]

  const [highlightedSection, setHighlightedSection] = useState(currentSection)
  const navigationLinksRef = useRef(null)
  const navigationButtonRefs = useRef({})
  const highlightedSectionRef = useRef(currentSection)

  const moveNavigationIndicator = useCallback((sectionId) => {
    const navigationLinks = navigationLinksRef.current
    const button = navigationButtonRefs.current[sectionId]
    if (!navigationLinks || !button) return

    const listBounds = navigationLinks.getBoundingClientRect()
    const buttonBounds = button.getBoundingClientRect()
    const indicatorContentWidth = Math.max(buttonBounds.width, button.scrollWidth)
    const availableWidth = Math.max(buttonBounds.width, listBounds.right - buttonBounds.left)
    const indicatorWidth = Math.min(indicatorContentWidth + 8, availableWidth)
    navigationLinks.style.setProperty(
      '--nav-indicator-x',
      `${buttonBounds.left - listBounds.left + navigationLinks.scrollLeft}px`
    )
    navigationLinks.style.setProperty(
      '--nav-indicator-y',
      `${buttonBounds.top - listBounds.top + navigationLinks.scrollTop}px`
    )
    navigationLinks.style.setProperty(
      '--nav-indicator-width',
      `${indicatorWidth}px`
    )
    navigationLinks.style.setProperty(
      '--nav-indicator-height',
      `${Math.max(buttonBounds.height, button.scrollHeight)}px`
    )
    navigationLinks.dataset.indicatorReady = 'true'
    highlightedSectionRef.current = sectionId
    setHighlightedSection(sectionId)
  }, [])

  useLayoutEffect(() => {
    highlightedSectionRef.current = currentSection
    const updateIndicator = () => moveNavigationIndicator(highlightedSectionRef.current)
    updateIndicator()
    window.addEventListener('resize', updateIndicator)

    const navigationLinks = navigationLinksRef.current
    const observer = navigationLinks && 'ResizeObserver' in window
      ? new ResizeObserver(updateIndicator)
      : null
    if (observer && navigationLinks) {
      observer.observe(navigationLinks)
      Object.values(navigationButtonRefs.current).forEach((button) => {
        if (button) observer.observe(button)
      })
    }

    return () => {
      window.removeEventListener('resize', updateIndicator)
      observer?.disconnect()
    }
  }, [moveNavigationIndicator, currentSection, collapsed])

  const renderNavItem = (item) => (
    <button
      key={item.id}
      ref={(element) => { navigationButtonRefs.current[item.id] = element }}
      type="button"
      className={[
        currentSection === item.id ? 'active' : '',
        highlightedSection === item.id ? 'is-highlighted' : '',
      ].filter(Boolean).join(' ')}
      onMouseEnter={() => moveNavigationIndicator(item.id)}
      onFocus={() => moveNavigationIndicator(item.id)}
      onClick={() => setCurrentSection(item.id)}
      aria-label={`Go to ${item.label}${item.notificationCount ? `, ${item.notificationCount} notifications` : ''}`}
      aria-current={currentSection === item.id ? 'page' : undefined}
      title={collapsed ? item.label : undefined}
    >
      <span className="student-nav-icon"><StudentNavIcon name={item.icon || item.id} /></span>
      <span className="student-nav-label">{item.label}</span>
      {item.notificationCount > 0 && (
        <span className="student-nav-badge" aria-hidden="true">
          {item.notificationCount > 99 ? '99+' : item.notificationCount}
        </span>
      )}
    </button>
  )

  return (
    <nav className="student-navigation" aria-label="Student navigation">
      <div className="student-sidebar-heading">
        <p className="student-nav-heading">Workspace</p>
        <button
          type="button"
          className="student-sidebar-toggle"
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          aria-expanded={!collapsed}
          aria-controls="student-navigation-links"
          title={collapsed ? 'Expand navigation' : 'Collapse navigation'}
          onClick={onToggleCollapsed}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      </div>
      <div
        className="student-nav-links"
        id="student-navigation-links"
        ref={navigationLinksRef}
        onMouseLeave={() => moveNavigationIndicator(currentSection)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) moveNavigationIndicator(currentSection)
        }}
      >
        {navItems.map(renderNavItem)}
      </div>
    </nav>
  )
}
