import {
  areSameScholarship,
  calculateAverage,
  deduplicateSavedScholarships,
  getEligibleScholarships,
  getMinimumAverage,
  matchesAverageRequirement,
} from './scholarshipEligibility'

describe('scholarship eligibility matching', () => {
  it('calculates the average from numeric and string grades', () => {
    expect(calculateAverage([{ grade: 88 }, { grade: '92' }])).toBe(90)
    expect(calculateAverage([])).toBeNull()
  })

  it.each([
    ['Minimum average of 85%', 85],
    ['95 Averages', 95],
    ['90 and above', 90],
    ['90% and above', 90],
    ['90 above averages', 90],
    ['90 above average', 90],
    ['Average of at least 86%', 86],
    ['Maintain an average not less than 88', 88],
    ['Maintain a 90% general average', 90],
    ['At least 87 average', 87],
    ['Grades of 89% or higher', 89],
    ['Must be a Grade 12 student', null],
    ['Minimum GPA of 3.5', null],
    ['Average of 3.5 GPA', null],
  ])('reads an explicit grade threshold from "%s"', (eligibility, expected) => {
    expect(getMinimumAverage(eligibility)).toBe(expected)
  })

  it('matches only available scholarships whose stated minimum is met', () => {
    const scholarships = [
      { id: 1, eligibility: 'Minimum average of 90%' },
      { id: 2, eligibility: 'At least 95 average' },
      { id: 3, eligibility: 'Minimum average of 80%', status: 'Closed' },
      { id: 4, eligibility: 'Must be a senior high school student' },
    ]

    expect(getEligibleScholarships(scholarships, 90).map(({ id }) => id)).toEqual([1])
    expect(getEligibleScholarships(scholarships, null)).toEqual([])
  })

  it('checks a student average against a scholarship minimum without rounding', () => {
    const scholarship = { eligibility: 'Minimum average of 90%' }

    expect(matchesAverageRequirement(scholarship, 90)).toBe(true)
    expect(matchesAverageRequirement(scholarship, 89.99)).toBe(false)
    expect(matchesAverageRequirement(scholarship, null)).toBe(false)
  })

  it('counts duplicate saved rows with different IDs or title variants once', () => {
    const saved = deduplicateSavedScholarships([
      { id: 'admin-scholarship-3', name: 'DOST' },
      { id: 'admin-scholarship-4', name: 'DOST' },
      { id: 'Government-College-Scholarship', name: 'Provincial Goverments College Scolarship Program (PGCSP)' },
      { id: 'admin-scholarship-2', name: 'Provincial Government College Scholarship Program (PGCSP)' },
    ])

    expect(saved).toHaveLength(2)
    expect(saved.find(({ name }) => name === 'DOST').duplicateIds).toEqual([
      'admin-scholarship-3',
      'admin-scholarship-4',
    ])
    expect(areSameScholarship(saved[0], { id: 'admin-scholarship-4', name: 'DOST' })).toBe(true)
  })
})
