import { getSavedScholarshipDeadlineReminders } from './scholarshipNotifications'

describe('saved scholarship deadline reminders', () => {
  it('lists every saved scholarship, including expired and missing deadlines', () => {
    const deadline = (date) => new Date(date).toISOString()
    const savedScholarships = [
      { id: 'later', deadline: deadline('2027-01-30T00:00:00Z') },
      { id: 'expired', deadline: deadline('2026-11-30T00:00:00Z') },
      { id: 'missing' },
      { id: 'invalid', deadline: 'not-a-date' },
      { id: 'soon', deadline: deadline('2026-12-02T00:00:00Z') },
    ]

    expect(getSavedScholarshipDeadlineReminders(savedScholarships).map(({ id }) => id)).toEqual([
      'expired',
      'soon',
      'later',
      'missing',
      'invalid',
    ])
  })
})
