import React from 'react'
import '../styles/ScholarshipNotifier.css'
import { getSavedScholarshipDeadlineReminders } from '../utils/scholarshipNotifications.js'

export default function ScholarshipNotifier({ savedScholarships }) {
  const deadlineReminders = getSavedScholarshipDeadlineReminders(savedScholarships)

  return (
    <section className="student-page student-page-notifier" aria-label="Scholarship Notifier">
      <h2>Deadline Reminders</h2>

      {deadlineReminders.length === 0 ? (
        <p>You have no saved scholarships yet.</p>
      ) : (
        <ul className="notifier-list">
          {deadlineReminders.map((sch) => {
            const deadlineDate = sch.deadline ? new Date(sch.deadline) : null
            const hasDeadline = deadlineDate && Number.isFinite(deadlineDate.getTime())

            return (
              <li className="card notifier-card" key={sch.id}>
                <h3>{sch.name}</h3>
                <p>
                  {hasDeadline ? (
                    <>
                      <strong>Deadline:</strong>{' '}
                      <time dateTime={deadlineDate.toISOString()}>
                        {deadlineDate.toLocaleDateString()}
                      </time>
                    </>
                  ) : 'No deadline provided'}
                </p>
              </li>
            )
          })}
        </ul>
      )}

      <p className="note">
        Deadlines are listed for every saved scholarship. Scholarships without a deadline are marked.
      </p>
    </section>
  )
}
