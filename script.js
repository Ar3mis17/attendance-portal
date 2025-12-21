const SCRIPT_URL = "PASTE_YOUR_APPS_SCRIPT_URL_HERE";

let currentUser = null;

/* ================= LOGIN ================= */

async function login() {
  const role = document.getElementById("role").value;
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (!username || !password) {
    alert("Enter credentials");
    return;
  }

  const action = role === "student" ? "studentLogin" : "teacherLogin";

  const res = await fetch(
    `${SCRIPT_URL}?action=${action}&username=${username}&password=${password}`
  );
  const data = await res.json();

  if (data.result !== "success") {
    alert(data.message);
    return;
  }

  currentUser = { role, ...data };

  role === "student" ? loadStudentView() : loadTeacherView();
}

/* ================= STUDENT VIEW ================= */

async function loadStudentView() {
  const res = await fetch(
    `${SCRIPT_URL}?action=getStudentAttendance&studentName=${encodeURIComponent(currentUser.studentName)}`
  );
  const data = await res.json();

  let html = `<h3>Welcome ${currentUser.studentName}</h3>`;

  for (const subject in data.attendance) {
    const s = data.attendance[subject];
    const percent =
      ((s.attendedCount / s.totalLectures) * 100).toFixed(2);

    html += `
      <h4>${subject}</h4>
      <p>${s.attendedCount} / ${s.totalLectures} (${percent}%)</p>
    `;
  }

  document.getElementById("output").innerHTML = html;
}

/* ================= TEACHER VIEW ================= */

async function loadTeacherView() {
  const subject = currentUser.subject;

  const res = await fetch(
    `${SCRIPT_URL}?action=getSubjectAttendance&subject=${encodeURIComponent(subject)}`
  );
  const data = await res.json();

  renderTeacherTable(subject, data.data);
}

function renderTeacherTable(subject, data) {
  let html = `<h3>Subject: ${subject}</h3><table><tr>`;

  data[0].forEach(h => html += `<th>${h}</th>`);
  html += "</tr>";

  for (let i = 1; i < data.length; i++) {
    html += "<tr>";
    html += `<td>${data[i][0]}</td>`;

    for (let j = 1; j < data[i].length; j++) {
      const val = data[i][j];
      html += `
        <td>
          ${val || ""}
          <br>
          <button onclick="toggleAttendance('${subject}','${data[i][0]}','${data[0][j]}','${val}')">
            Toggle
          </button>
        </td>`;
    }
    html += "</tr>";
  }

  html += "</table>";
  document.getElementById("output").innerHTML = html;
}

async function toggleAttendance(subject, student, lecture, currentValue) {
  const newValue = currentValue === "Present" ? "" : "Present";

  await fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "updateAttendance",
      subject,
      studentName: student,
      lecture,
      value: newValue,
      username: currentUser.username,
      password: currentUser.password
    })
  });

  loadTeacherView(); // refresh
}
