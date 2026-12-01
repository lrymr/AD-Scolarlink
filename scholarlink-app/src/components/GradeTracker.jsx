import React, { useState } from 'react'
import '../styles/GradeTracker.css'

export default function GradeTracker({ grades, onAddGrade, onUpdateGrade, onRemoveGrade }) {
  const [subject, setSubject] = useState('')
  const [grade, setGrade] = useState('')
  const [period, setPeriod] = useState('1st Grading')
  const [editingId, setEditingId] = useState(null)
  const [editSubject, setEditSubject] = useState('')
  const [editGrade, setEditGrade] = useState('')
  const [editPeriod, setEditPeriod] = useState('1st Grading')

  const gradingPeriods = [
    '1st Grading',
    '2nd Grading',
    '3rd Grading',
    '4th Grading',
  ]

  const average =
    grades.length === 0
      ? 0
      : (grades.reduce((acc, g) => acc + Number(g.grade), 0) / grades.length).toFixed(2)

  async function addGrade(e) {
    e.preventDefault()
    if (!subject.trim() || !grade) return
    const numericGrade = Number(grade)
    if (numericGrade < 0 || numericGrade > 100) return alert('Grade should be between 0 and 100')
    const newGrade = { subject: subject.trim(), grade: numericGrade, period }
    if (onAddGrade) await onAddGrade(newGrade)
    setSubject('')
    setGrade('')
    setPeriod('1st Grading')
  }

  function removeGrade(id) {
    if (onRemoveGrade) onRemoveGrade(id)
  }

  function startEditing(savedGrade) {
    setEditingId(savedGrade.id)
    setEditSubject(savedGrade.subject)
    setEditGrade(String(savedGrade.grade))
    setEditPeriod(savedGrade.period)
  }

  function cancelEditing() {
    setEditingId(null)
    setEditSubject('')
    setEditGrade('')
    setEditPeriod('1st Grading')
  }

  async function saveEditing(e) {
    e.preventDefault()
    const numericGrade = Number(editGrade)
    if (!editSubject.trim() || !editGrade || numericGrade < 0 || numericGrade > 100) {
      return
    }

    if (onUpdateGrade) {
      await onUpdateGrade(editingId, {
        subject: editSubject.trim(),
        grade: numericGrade,
        period: editPeriod,
      })
    }
    cancelEditing()
  }

  return (
    <section className="student-page student-page-grades" aria-label="Grade Tracker">
      <h2>Grade Tracker</h2>

      <form onSubmit={addGrade} className="grade-form">
        <label htmlFor="subject">Subject Name</label>
        <input
          id="subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Enter subject"
          required
        />

        <label htmlFor="grade">Grade (%)</label>
        <input
          id="grade"
          type="number"
          min="0"
          max="100"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          placeholder="Enter grade"
          required
        />

        <label htmlFor="period">Grading Period</label>
        <select
          id="period"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          required
        >
          {gradingPeriods.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>

        <button type="submit">Add Grade</button>
      </form>

      <div className="grades-list">
        {grades.length === 0 ? (
          <p>No grades entered yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Grade</th>
                <th>Period</th>
                <th>Edit</th>
                <th>Delete</th>
              </tr>
            </thead>
            <tbody>
              {grades.map((g) => (
                <tr key={g.id ?? `${g.subject}-${g.period}-${g.grade}`}>
                  {editingId === g.id ? (
                    <>
                      <td>
                        <input
                          aria-label={`Edit subject for ${g.subject}`}
                          value={editSubject}
                          onChange={(e) => setEditSubject(e.target.value)}
                          required
                        />
                      </td>
                      <td>
                        <input
                          aria-label={`Edit grade for ${g.subject}`}
                          type="number"
                          min="0"
                          max="100"
                          value={editGrade}
                          onChange={(e) => setEditGrade(e.target.value)}
                          required
                        />
                      </td>
                      <td>
                        <select
                          aria-label={`Edit period for ${g.subject}`}
                          value={editPeriod}
                          onChange={(e) => setEditPeriod(e.target.value)}
                        >
                          {gradingPeriods.map((p) => (
                            <option key={p}>{p}</option>
                          ))}
                        </select>
                      </td>
                      <td className="grade-actions">
                        <button
                          type="button"
                          className="grade-edit-control grade-save"
                          onClick={saveEditing}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="grade-edit-control grade-cancel"
                          onClick={cancelEditing}
                        >
                          Cancel
                        </button>
                      </td>
                      <td />
                    </>
                  ) : (
                    <>
                      <td>{g.subject}</td>
                      <td>{g.grade}%</td>
                      <td>{g.period}</td>
                      <td className="grade-actions">
                        <button
                          type="button"
                          className="edit-grade"
                          aria-label={`Edit grade for ${g.subject}`}
                          onClick={() => startEditing(g)}
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="m16 4 4 4M4 20l4.5-1 11-11a2.1 2.1 0 0 0-3-3l-11 11L4 20Z" />
                          </svg>
                        </button>
                      </td>
                      <td className="grade-actions">
                        <button
                          type="button"
                          className="delete-grade"
                          aria-label={`Delete grade for ${g.subject}`}
                          onClick={() => removeGrade(g.id)}
                        >
                          <svg aria-hidden="true" viewBox="0 0 24 24">
                            <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                          </svg>
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p>
        <strong>Average Grade: </strong> {grades.length > 0 ? `${average}%` : 'N/A'}
      </p>

      <p>
        <em>
          Note: This grade tracker helps you monitor academic progress. Scholarship eligibility depends on other criteria, too.
        </em>
      </p>
    </section>
  )
}
