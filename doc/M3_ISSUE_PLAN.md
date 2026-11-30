# Milestone 3 — Proposed GitHub Project issues

**Planning draft, not a record of issues created in GitHub.** Confirm assignments with each team member. Create the issues on the actual M3 GitHub Project board and update the repository homepage with the precise project-board URL.

The source project lists five team members: Mija Wheeler, Tishya Chhabra, Brian Yao, Trynt Gregory, and Lourine Lalican. The following is a suggested work allocation for Milestone 3, with at least one issue proposed in each column per person.

| Proposed owner | Proposed In Progress issue | Proposed Backlog issue |
|---|---|---|
| Mija Wheeler | Test student study-spot searching, map and filters across screen sizes | Refine accessibility and keyboard navigation for search/filter controls |
| Tishya Chhabra | Verify schedule creation, invitations, and calendar workflows | Add end-to-end tests for reschedule, cancel, and invitation responses |
| Brian Yao | Integrate admin review dashboard and server-side approval validation | Extend moderation workflow with rejection reasons and audit trail |
| Trynt Gregory | Validate real TheBus HEA arrivals and campus stop markers | Expand Rainbow Shuttle stop coverage with verified official coordinates |
| Lourine Lalican | Publish updated user/developer guides with real screenshots | Add documentation for production deployment, troubleshooting and UAT |

Suggested acceptance criteria for the dashboard issue:

- Only admins can access `/dashboard` and perform approvals.
- All `PENDING` spots are listed and every editable Spot field is present.
- Latitude and longitude are mandatory and range-checked before approving.
- A successful submission saves changes and sets status to `APPROVED` atomically.
- The spot then appears in student-facing approved map/list and scheduling.
- A non-admin request and a second approval of the same pending item both fail safely.

**GitHub project board:** https://github.com/orgs/Consonant-Soup/projects

The link above is the organization project directory, **not** a verified URL for the team’s specific M3 board. Replace it after creating or identifying M3. Once issues are created, move five assigned issues to *In Progress* and at least five others to *Backlog*, then confirm both statuses on the actual board.
