
import React, { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard.jsx'
import ScholarshipDirectory from './components/ScholarshipDirectory.jsx'
import ScholarshipNotifier from './components/ScholarshipNotifier.jsx'
import GradeTracker from './components/GradeTracker.jsx'
import PathFinder from './components/PathFinder.jsx'
import SavedScholarships from './components/SavedScholarships.jsx'
import ApplicationChecklist from './components/ApplicationChecklist.jsx'
import StudentProfile from './components/StudentProfile.jsx'
import Navigation from './components/Navigation.jsx'
import AuthContainer from './components/AuthContainer.jsx'
import AdminDashboard from './components/AdminDashboard.jsx'
import StudentNotifications from './components/StudentNotifications.jsx'
import StudentAnnouncements from './components/StudentAnnouncements.jsx'
import ScholarshipEligibilityAlerts from './components/ScholarshipEligibilityAlerts.jsx'
import {
  areSameScholarship,
  calculateAverage,
  deduplicateSavedScholarships,
  getEligibleScholarships,
} from './utils/scholarshipEligibility.js'
import { getSavedScholarshipDeadlineReminders } from './utils/scholarshipNotifications.js'

const API_URL = '/api'

function getThemePreference(key) {
  const savedTheme = localStorage.getItem(key)
  if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme

  const legacyTheme = localStorage.getItem('scholarlink_theme') === 'dark' ? 'dark' : 'light'
  localStorage.setItem(key, legacyTheme)
  return legacyTheme
}

async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('scholarlink_token')
  const headers = new Headers(options.headers || {})

  if (!(options.body instanceof FormData) && !headers.has('Content-Type') && options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || 'Request failed')
  }

  return data
}

export default function App() {
  const [currentSection, setCurrentSection] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [studentTheme, setStudentTheme] = useState(() => getThemePreference('scholarlink_student_theme'))
  const [adminTheme, setAdminTheme] = useState(() => getThemePreference('scholarlink_admin_theme'))

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('scholarlink_user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const [profile, setProfile] = useState({
    name: '',
    school: '',
    gradeLevel: '',
    strand: '',
    targetCourse: '',
  })

  const [savedScholarships, setSavedScholarships] = useState([])
  const [grades, setGrades] = useState([])
  const [checklist, setChecklist] = useState([])
  const [adminScholarships, setAdminScholarships] = useState([])
  const [scholarshipError, setScholarshipError] = useState('')
  const [notifications, setNotifications] = useState([])
  const [announcements, setAnnouncements] = useState([])

  useEffect(() => {
    if (!user || user.role === 'admin') return undefined

    let active = true
    const refreshScholarships = async () => {
      try {
        const data = await apiFetch('/scholarships')
        if (!Array.isArray(data)) {
          throw new Error('The scholarship directory returned an invalid response.')
        }

        if (active) {
          setAdminScholarships(data)
          setScholarshipError('')
        }
      } catch (error) {
        if (active) setScholarshipError(error.message)
      }
    }

    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refreshScholarships()
    }

    refreshScholarships()
    const refreshInterval = window.setInterval(refreshScholarships, 30000)
    document.addEventListener('visibilitychange', refreshWhenVisible)

    return () => {
      active = false
      window.clearInterval(refreshInterval)
      document.removeEventListener('visibilitychange', refreshWhenVisible)
    }
  }, [user, currentSection])

  useEffect(() => {
    if (!user || user.role === 'admin') return

    Promise.all([
      apiFetch('/profile')
        .then((data) => setProfile(data || {
          name: '',
          school: '',
          gradeLevel: '',
          strand: '',
          targetCourse: '',
        }))
        .catch(() => setProfile({
          name: '',
          school: '',
          gradeLevel: '',
          strand: '',
          targetCourse: '',
        })),

      apiFetch('/saved-scholarships')
        .then((data) => setSavedScholarships(deduplicateSavedScholarships(Array.isArray(data) ? data : [])))
        .catch(() => setSavedScholarships([])),

      apiFetch('/grades')
        .then((data) => setGrades(Array.isArray(data) ? data : []))
        .catch(() => setGrades([])),

      apiFetch('/checklist')
        .then((data) => setChecklist(Array.isArray(data) ? data : []))
        .catch(() => setChecklist([])),

      apiFetch('/notifications')
        .then((data) => setNotifications(Array.isArray(data) ? data : []))
        .catch(() => setNotifications([])),

      apiFetch('/announcements')
        .then((data) => setAnnouncements(Array.isArray(data) ? data : []))
        .catch(() => setAnnouncements([])),
    ])
  }, [user])

  async function handleProfileUpdate(newProfile) {
    const data = await apiFetch('/profile', {
      method: 'PUT',
      body: JSON.stringify(newProfile),
    })

    const nextProfile = data.profile || newProfile
    setProfile(nextProfile)
    return nextProfile
  }

  async function handleToggleSavedScholarship(scholarship) {
    const existing = savedScholarships.find((item) => areSameScholarship(item, scholarship))

    if (existing) {
      const ids = existing.duplicateIds || [existing.id]
      setSavedScholarships((current) =>
        current.filter((item) => !areSameScholarship(item, scholarship))
      )

      await Promise.all(ids.map((id) => apiFetch(`/saved-scholarships/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })))

      return
    }

    const next = { ...scholarship, applicationStatus: 'Interested' }

    setSavedScholarships((current) => deduplicateSavedScholarships([...current, next]))

    await apiFetch('/saved-scholarships', {
      method: 'POST',
      body: JSON.stringify(next),
    })
  }

  async function handleUpdateSavedScholarshipStatus(id, status) {
    const savedScholarship = savedScholarships.find((item) =>
      item.id === id || item.duplicateIds?.includes(id)
    )
    if (!savedScholarship) return

    const ids = savedScholarship.duplicateIds || [savedScholarship.id]

    setSavedScholarships((current) => current.map((item) =>
      areSameScholarship(item, savedScholarship) ? { ...item, applicationStatus: status } : item
    ))

    await Promise.all(ids.map((savedId) => apiFetch(`/saved-scholarships/${encodeURIComponent(savedId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ applicationStatus: status }),
    })))
  }

  async function handleRemoveSavedScholarship(id) {
    const savedScholarship = savedScholarships.find((item) =>
      item.id === id || item.duplicateIds?.includes(id)
    )
    if (!savedScholarship) return

    const ids = savedScholarship.duplicateIds || [savedScholarship.id]
    setSavedScholarships((current) =>
      current.filter((item) => !areSameScholarship(item, savedScholarship))
    )

    await Promise.all(ids.map((savedId) => apiFetch(`/saved-scholarships/${encodeURIComponent(savedId)}`, {
      method: 'DELETE',
    })))
  }

  async function handleAddGrade(newGrade) {
    const created = await apiFetch('/grades', {
      method: 'POST',
      body: JSON.stringify(newGrade),
    })

    setGrades((current) => [created, ...current])
  }

  async function handleRemoveGrade(id) {
    setGrades((current) => current.filter((item) => item.id !== id))

    await apiFetch(`/grades/${id}`, {
      method: 'DELETE',
    })
  }

  async function handleAddChecklistItem(name) {
    const created = await apiFetch('/checklist', {
      method: 'POST',
      body: JSON.stringify({ name, completed: false }),
    })

    setChecklist((current) => [...current, created])
  }

  async function handleToggleChecklistItem(id, completed) {
    const updated = checklist.map((item) =>
      item.id === id ? { ...item, completed } : item
    )

    setChecklist(updated)

    await apiFetch(`/checklist/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    })
  }

  function handleLogout() {
    localStorage.removeItem('scholarlink_token')
    localStorage.removeItem('scholarlink_user')
    setUser(null)
    setCurrentSection('dashboard')
  }

  function handleToggleStudentTheme() {
    const nextTheme = studentTheme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('scholarlink_student_theme', nextTheme)
    setStudentTheme(nextTheme)
  }

  function handleToggleAdminTheme() {
    const nextTheme = adminTheme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('scholarlink_admin_theme', nextTheme)
    setAdminTheme(nextTheme)
  }

  const scholarships = adminScholarships
  const average = calculateAverage(grades)
  const eligibleScholarships = getEligibleScholarships(scholarships, average)
  const notifierCount = getSavedScholarshipDeadlineReminders(savedScholarships).length

  if (!user) {
    return (
      <AuthContainer
        onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
      />
    )
  }

  if (user.role === 'admin') {
    return (
      <AdminDashboard
        admin={user}
        onLogout={handleLogout}
        theme={adminTheme}
        onToggleTheme={handleToggleAdminTheme}
      />
    )
  }

  return (
    <div className="app-container" data-theme={studentTheme}>
      <div className="student-app-shell">
        <aside className="student-sidebar" data-sidebar-collapsed={sidebarCollapsed}>
          <div className="student-brand">
            <img
              className="student-brand-logo"
              src={`${process.env.PUBLIC_URL}/scholarlink-logo.png`}
              alt=""
            />
            <span className="student-brand-copy">
              <strong>ScholarLink</strong>
              <small>STUDENT PORTAL</small>
            </span>
          </div>
          <Navigation
            currentSection={currentSection}
            setCurrentSection={setCurrentSection}
            notificationCount={notifierCount}
            inboxCount={notifications.length}
            collapsed={sidebarCollapsed}
            onToggleCollapsed={() => setSidebarCollapsed((collapsed) => !collapsed)}
          />
        </aside>

        <div className="student-workspace">
          <header className="student-header">
            <div className="student-header-brand">
              <span className="student-header-brand-copy">
                <strong>ScholarLink</strong>
                <small>Student workspace</small>
              </span>
            </div>
            <div className="student-header-actions">
              <div className="student-header-profile">
                <span className="student-header-avatar" aria-hidden="true">
                  {(user.name || 'S').charAt(0).toUpperCase()}
                </span>
                <span className="student-header-profile-copy">
                  <strong>{user.name}</strong>
                  <small>Welcome back</small>
                </span>
              </div>
              <button
                type="button"
                className={`theme-toggle ${studentTheme === 'dark' ? 'is-dark' : 'is-light'}`}
                onClick={handleToggleStudentTheme}
                aria-pressed={studentTheme === 'dark'}
                aria-label={studentTheme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'}
              >
                <span className="theme-toggle-track" aria-hidden="true">
                  <span className="theme-toggle-thumb" />
                </span>
                <span className="theme-toggle-label">{studentTheme === 'dark' ? 'NIGHT' : 'DAY'}</span>
              </button>
              <button type="button" className="student-logout" onClick={handleLogout}>
                Log out
              </button>
            </div>
          </header>

          <main className="student-main">
            {scholarshipError && (
              <p className="student-scholarship-error" role="alert">
                The scholarship directory could not be refreshed: {scholarshipError}
              </p>
            )}

            {currentSection !== 'dashboard' && (
              <ScholarshipEligibilityAlerts
                average={average}
                scholarships={eligibleScholarships}
                savedScholarships={savedScholarships}
                onToggleSavedScholarship={handleToggleSavedScholarship}
              />
            )}

            {currentSection === 'dashboard' && (
              <Dashboard
                profile={profile}
                scholarships={scholarships}
                savedScholarships={savedScholarships}
                grades={grades}
                eligibleScholarships={eligibleScholarships}
                average={average}
                onToggleSavedScholarship={handleToggleSavedScholarship}
                onNavigate={setCurrentSection}
              />
            )}

            {currentSection === 'directory' && (
              <ScholarshipDirectory
                scholarships={scholarships}
                savedScholarships={savedScholarships}
                average={average}
                toggleSave={handleToggleSavedScholarship}
              />
            )}

            {currentSection === 'notifier' && (
              <ScholarshipNotifier
                savedScholarships={savedScholarships}
              />
            )}

            {currentSection === 'grades' && (
              <GradeTracker
                grades={grades}
                onAddGrade={handleAddGrade}
                onRemoveGrade={handleRemoveGrade}
              />
            )}

            {currentSection === 'pathfinder' && (
              <PathFinder grades={grades} />
            )}

            {currentSection === 'saved' && (
              <SavedScholarships
                savedScholarships={savedScholarships}
                onUpdateStatus={handleUpdateSavedScholarshipStatus}
                onRemoveScholarship={handleRemoveSavedScholarship}
              />
            )}

            {currentSection === 'checklist' && (
              <ApplicationChecklist
                checklist={checklist}
                onAddItem={handleAddChecklistItem}
                onToggleItem={handleToggleChecklistItem}
              />
            )}

            {currentSection === 'profile' && (
              <StudentProfile
                profile={profile}
                updateProfile={handleProfileUpdate}
              />
            )}

            {currentSection === 'notifications' && (
              <StudentNotifications notifications={notifications} />
            )}

            {currentSection === 'announcements' && (
              <StudentAnnouncements announcements={announcements} />
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
