## My system: <KatitikLumina: Meeting Minutes and Action Items>

**Developer:** <Sillar, Romeo L. Jr. > (<BSIT-3A>)

### The problem in my own words
2 to 4 sentences: who has the problem, what goes wrong today, and what your system will fix.

For me the problem that the people facing today is all about the time tracking in terms of their meeting schedules. Just like the meeting that they forgot what they discussed about. This system solves the problem by providing their recent meetings agenda and their future meeting agendas that they can plan ahead of time.



### Roles
| Role | What they can do |
| --- | --- |
| <Secretary> | create, update, delete, read |
| <Member> | read,suggest |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| <users> | user_id, username, password, role |
| <meetings> | meeting_id, title, meeting_date, location, minutes  |
| <attendees> | attendee_id,attendee_id, meeting_id, user_id |
| <Action itemd> | action_id, meeting_id, owner_id, task_description, due_date, status |

### Key feature

The system checks which tasks are still unfinished or overdue and shows them for the next meeting. PHP checks the tasks to make sure secretary can only update their own assigned tasks.

### Rules (who can do what)
- <Rule 1: The Secretary can create, view, update, and delete meetings, attendees, and action items.>
- <Rule 2: Members can only view meetings they attended.>
- <Rule 3: Members can only view and the secretary can update the status of action items assigned to them.>