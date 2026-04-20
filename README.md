# Attendance Portal

[AttendanceOS](attendance-app/public/index.html) lets students check their attendance by subject and review a cumulative chart of classes attended. Faculty can view the class register and switch individual lecture entries between present and absent.

## Running the portal

1. Use `attendance-app/` as the project root. Run `npm install` there.
2. Set `GOOGLE_SCRIPT_URL` in the server environment to the deployed Google Apps Script web app URL ending in `/exec`. Keep this value out of the repository.
3. Serve `public/` and the [Node.js handler](attendance-app/api/index.js) together on the same origin. For a Vercel project, select `attendance-app/` as the root directory. For local development with the Vercel CLI, run `vercel dev` from that directory and open the address it prints.

The landing page can be previewed by opening `attendance-app/public/index.html`. Login and attendance changes require the proxy and a separate Apps Script deployment. The proxy returns HTTP 503 when the URL is missing.

## Backend requirements

The browser calls `/api`. The handler forwards query parameters to Apps Script and returns JSON. The dashboard expects these actions.

| Action | Parameters | Response used by the portal |
| --- | --- | --- |
| `studentLogin` | `name`, `roll` | `success` and `subjects` with teacher, subject, percent, attended and total |
| `getStudentSubjectDetails` | `roll`, `teacherName` | `success` and `history` with date and status |
| `teacherLogin` | `email`, `pass` | `success`, `name` and `subject` |
| `getTeacherSheet` | `teacherName` | `data` with a header row followed by student rows |
| `toggleAttendance` | `teacherName`, `subject`, `roll`, `colIndex`, `status` | JSON response to the update |

Use synthetic data for testing. The supplied client sends credentials in query strings and identifies faculty by name on subsequent requests. Before handling real records, move credentials out of URLs and enforce authentication and authorization on the backend for each read and update.

## Device and spreadsheet examples

The project describes a portable ESP8266 reader with an R307 fingerprint sensor, an RC522 RFID reader and an I²C display. The device sends attendance events over Wi-Fi to Apps Script, which records them in Google Sheets. The device firmware and Apps Script source were absent from the project exports.

- [Scan events](examples/scan-events.json) show the two recorded event formats with dummy IDs. These are device events, separate from the dashboard actions above.
- [Subject register](examples/subject.csv) illustrates the five summary columns followed by one column per lecture. For example, `2_01/01/26` denotes the second lecture on January 1. The example uses a fictional student.

## Earlier versions

- [Embedded portal](portal-v1/index.html) displays a hosted web app in an iframe. Replace `about:blank` with a URL suitable for public embedding.
- The original [login page](index.html) and [script](script.js) at the repository root predate AttendanceOS and use a different backend contract.

The January–April 2026 import commits use milestones from the project schedule. Their dates represent the planned stages of the work.
