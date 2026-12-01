import React from 'react'

export default function StudentNotifications({ notifications }) {
  return (
    <section className="student-page student-page-inbox" aria-label="Inbox">
      <h2>Inbox</h2>
      {notifications.length === 0 ? (
        <p>Your inbox is empty.</p>
      ) : (
        <div>
          {notifications.map((notification) => (
            <article className="card" key={notification.id}>
              <h3>{notification.title}</h3>
              <p>{notification.message}</p>
              <small>{new Date(notification.created_at).toLocaleString()}</small>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
