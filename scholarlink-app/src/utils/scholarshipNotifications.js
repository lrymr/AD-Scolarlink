export function getSavedScholarshipDeadlineReminders(savedScholarships) {
  const deadlineTimestamp = (scholarship) => {
    const timestamp = new Date(scholarship.deadline).getTime()
    return Number.isFinite(timestamp) ? timestamp : Number.POSITIVE_INFINITY
  }

  return [...savedScholarships].sort((first, second) => (
    deadlineTimestamp(first) - deadlineTimestamp(second)
  ))
}
