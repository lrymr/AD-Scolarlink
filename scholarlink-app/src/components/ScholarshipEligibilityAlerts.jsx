import React from 'react'
import { areSameScholarship } from '../utils/scholarshipEligibility.js'

export default function ScholarshipEligibilityAlerts({
  average,
  scholarships,
  savedScholarships,
  onToggleSavedScholarship,
}) {
  if (average === null || scholarships.length === 0) return null

  return (
    <section className="dashboard-eligibility-alerts" aria-label="Scholarship eligibility notifications">
      {scholarships.map((scholarship) => {
        const isSaved = savedScholarships.some((saved) => areSameScholarship(saved, scholarship))

        return (
          <article className="dashboard-eligibility-alert" key={scholarship.id} role="status">
            <span className="dashboard-eligibility-icon" aria-hidden="true">✓</span>
            <div className="dashboard-eligibility-copy">
              <strong>You're eligible for {scholarship.name}</strong>
              <p>
                Your average of {Math.round(average)} meets this scholarship's stated grade requirement.
              </p>
            </div>
            {!isSaved && (
              <button
                type="button"
                className="dashboard-eligibility-action"
                onClick={() => onToggleSavedScholarship(scholarship)}
              >
                Save now
              </button>
            )}
          </article>
        )
      })}
    </section>
  )
}
