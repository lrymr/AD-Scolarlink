export function calculateAverage(grades) {
  const numericGrades = grades
    .map((item) => Number(item.grade))
    .filter(Number.isFinite)

  if (numericGrades.length === 0) return null

  return numericGrades.reduce((sum, grade) => sum + grade, 0) / numericGrades.length
}

function getSavedScholarshipIdentity(scholarship) {
  const name = String(scholarship.name || '').trim().toLowerCase()
  const acronym = name.match(/\(([a-z0-9]{2,12})\)\s*$/)
  if (acronym) return `acronym:${acronym[1]}`

  const normalizedName = name.replace(/[^a-z0-9]/g, '')
  if (normalizedName) return `name:${normalizedName}`

  return `id:${String(scholarship.id)}`
}

export function areSameScholarship(first, second) {
  if (!first || !second) return false

  const firstId = String(first.id ?? '')
  const secondId = String(second.id ?? '')
  if (firstId && secondId && firstId === secondId) return true

  return getSavedScholarshipIdentity(first) === getSavedScholarshipIdentity(second)
}

export function deduplicateSavedScholarships(scholarships) {
  const groups = new Map()

  scholarships.forEach((scholarship) => {
    const identity = getSavedScholarshipIdentity(scholarship)
    const ids = scholarship.duplicateIds || [scholarship.id]
    const existing = groups.get(identity)

    if (existing) {
      existing.duplicateIds = [...new Set([...existing.duplicateIds, ...ids])]
    } else {
      groups.set(identity, { ...scholarship, duplicateIds: [...new Set(ids)] })
    }
  })

  return Array.from(groups.values())
}

export function getMinimumAverage(eligibility = '') {
  const text = String(eligibility)
  const patterns = [
    /\b(?:general\s+)?average\s*(?:(?:of|is|:|=)\s*)?(?:(?:at least|minimum(?: of)?|above|not less than)\s*)?(\d{1,3}(?:\.\d+)?)\s*%?/i,
    /\b(?:at least|minimum(?: of)?)\s*(\d{1,3}(?:\.\d+)?)\s*%?\s*(?:or higher\s*)?(?:general\s+)?average\b/i,
    /\b(\d{1,3}(?:\.\d+)?)\s*%\s*(?:or higher\s*)?(?:general\s+)?average\b/i,
    /\b(\d{1,3}(?:\.\d+)?)\s*%?\s+averages?\b/i,
    /\b(\d{1,3}(?:\.\d+)?)\s*%?\s*(?:(?:and|or)\s+)?above\s+(?:general\s+)?averages?\b/i,
    /\bgrades?\s*(?:of|at least|>=|above)\s*(\d{1,3}(?:\.\d+)?)\s*%?/i,
    /^\s*(\d{1,3}(?:\.\d+)?)\s*%?\s*(?:and above|or higher|\+)\s*$/i,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (!match) continue

    const followingText = text.slice(match.index + match[0].length)
    if (/^\s*(?:GPA|grade points?)/i.test(followingText)) continue

    const minimum = Number(match[1])
    if (minimum >= 0 && minimum <= 100) return minimum
  }

  return null
}

export function matchesAverageRequirement(scholarship, average) {
  const minimumAverage = getMinimumAverage(scholarship.eligibility)
  return minimumAverage !== null && Number.isFinite(average) && average >= minimumAverage
}

export function getEligibleScholarships(scholarships, average) {
  if (average === null) return []

  return scholarships.filter((scholarship) => {
    if (scholarship.status === 'Closed') return false
    return matchesAverageRequirement(scholarship, average)
  })
}
