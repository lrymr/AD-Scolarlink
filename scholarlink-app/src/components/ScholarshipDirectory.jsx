import React, { useState, useEffect } from 'react'
import ScholarshipCard from './ScholarshipCard.jsx'
import {
  areSameScholarship,
  getMinimumAverage,
  matchesAverageRequirement,
} from '../utils/scholarshipEligibility.js'
import '../styles/ScholarshipDirectory.css'

export default function ScholarshipDirectory({ scholarships, savedScholarships, average = null, toggleSave }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('All')
  const [filterEducation, setFilterEducation] = useState('All')
  const [filterEligibility, setFilterEligibility] = useState('All')

  const filteredScholarships = scholarships.filter((sch) => {
    const matchesSearch =
      sch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sch.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesType = filterType === 'All' || sch.type === filterType
    const matchesEducation = filterEducation === 'All' || sch.educationLevel === filterEducation
    const matchesAverage = filterEligibility !== 'Average requirement met' ||
      matchesAverageRequirement(sch, average)
    const matchesEligibility =
      filterEligibility === 'All' ||
      (filterEligibility === 'Needs Verification' && sch.needsVerification === true) ||
      (filterEligibility === 'Average requirement met' && matchesAverage)

    return matchesSearch && matchesType && matchesEducation && matchesEligibility
  })

  function handleToggleSave(scholarship) {
    if (toggleSave) toggleSave(scholarship)
  }

  return (
    <section className="student-page student-page-directory" aria-label="Scholarship Directory">
      <h2>Scholarship Directory</h2>
      <p className="directory-average-summary" role="status">
        {average === null
          ? 'Add grades in Grade Tracker to compare your average with stated scholarship requirements.'
          : `Your current average is ${Number(average.toFixed(2))}. Each listing shows whether it meets its stated minimum average.`}
      </p>
      <div className="filters-card card">
        <input
          type="text"
          placeholder="Search scholarships..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search scholarships"
        />

        <div className="filters">
          <label>
            Scholarship Type:
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
              <option>All</option>
              <option>Government</option>
              <option>University</option>
              <option>Private</option>
            </select>
          </label>

          <label>
            Education Level:
            <select value={filterEducation} onChange={(e) => setFilterEducation(e.target.value)}>
              <option>All</option>
              <option>College</option>
              <option>Senior High School</option>
            </select>
          </label>

          <label>
            Eligibility:
            <select value={filterEligibility} onChange={(e) => setFilterEligibility(e.target.value)}>
              <option>All</option>
              <option>Needs Verification</option>
              <option>Average requirement met</option>
            </select>
          </label>
        </div>
      </div>

      <div className="scholarship-list">
        {filteredScholarships.length === 0 ? (
          <p>No scholarships match your criteria.</p>
        ) : (
          filteredScholarships.map((sch) => (
            <ScholarshipCard
              key={sch.id}
              scholarship={sch}
              average={average}
              minimumAverage={getMinimumAverage(sch.eligibility)}
              isSaved={savedScholarships.some((saved) => areSameScholarship(saved, sch))}
              toggleSave={handleToggleSave}
            />
          ))
        )}
      </div>
    </section>
  )
}
