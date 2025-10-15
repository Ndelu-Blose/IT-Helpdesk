# Imigi Helpdesk Ticket System

A full-stack Helpdesk application for IT support teams. This system allows users to create tickets, assign them to technicians, update ticket statuses, and track progress. Technicians can manage tickets and mark them as resolved. The app is built with **React** on the frontend and **Node.js/Express** on the backend, using **Axios** for API calls.

---

## Features

### User Features
- Create support tickets with title and description.
- Assign tickets to technicians.
- Update ticket status: Open, In Progress, Pending, Resolved.
- View all tickets.
- See assigned technician for each ticket.

### Technician Features
- Assign tickets to themselves using "Assign to Me".
- Update ticket statuses.
- Quick resolve button to mark tickets as resolved.
- View all tickets and their statuses.

### Admin / System Features
- Fetch all technicians for assignment.
- Session handling: automatic logout on token expiration.

---

## Technology Stack

- **Frontend:** React, Axios, CSS
- **Backend:** Node.js, Express
- **Database:** SQLLite
- **Authentication:** JWT (via token in headers)
