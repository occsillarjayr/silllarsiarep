## My system: <KatitikLumina: Meeting Minutes and Action Items>

**Developer:** Sillar, Romeo L. Jr.  (<BSIT-3A>)

### The problem in my own words
2 to 4 sentences: who has the problem, what goes wrong today, and what your system will fix.

One problem that people face today is keeping track of their meeting schedules and remembering what was discussed during previous meetings. Sometimes, important topics, assigned tasks, and upcoming meeting schedules are forgotten. This system helps solve the problem by recording meeting minutes, managing future meeting schedules, and tracking unfinished or overdue tasks.



### Roles
| Role | What they can do |
| --- | --- |
| Secretary | Create, view, update, and delete meetings, manage attendees, and manage all action items.|
| Member | View meetings they attended and view action items assigned to them. |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| users | user_id, username, password, role |
| meetings | meeting_id, title, meeting_date, location, minutes |
| attendees | attendee_id, meeting_id, user_id |
| Action items | action_id, meeting_id, owner_id, task_description, due_date, status |

### Key feature

Manage meeting schedules and meeting information.

Record meeting minutes so previous discussions can be reviewed.

Manage meeting attendees.

Assign action items to members.

Track pending, in-progress, completed, and overdue tasks.

Display unfinished and overdue tasks for monitoring before upcoming meetings.

Apply role-based access to protect system operations.


### Rules (who can do what)
- <Rule 1: The Secretary can create, view, update, and delete meetings, manage attendees, and create, update, and delete action items.>
- <Rule 2:Members can only view meetings they attended.>
- <Rule 3: Members can only view action items assigned to them. Only the secretary can create, update, delete, and change the status of action items.>