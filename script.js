const SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbyQHJGX5xCghGqFE39OPmR2_jgUzYSvD_7QgP6IFsHRDSu4QQklk0UNIaGavzhXLbwgtQ/exec";

let teacher = null;
let subject = null;

function login() {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  if (!username || !password) {
    alert("Enter login details");
    return;
  }

  teacher = { username, password };
  alert("Login successful. Start lecture using RFID.");
}

async function loadAttendance(sub) {
  subject = sub;
  document.getElementById("subjectTitle").innerText =
    "Subject: " + subject;

  const res = await fetch(
    `${SCRIPT_URL}?action=getSubjectAttendance&subject=${encodeURIComponent(subject)}`
  );
  const json = await res.json();

  if (json.result !== "success") {
    alert("Failed to load attendance");
    return;
  }

  renderTable(json.data);
}

function renderTable(data) {
  let html = "<table><tr>";

  data[0].forEach(h => html += `<th>${h}</th>`);
  html += "</tr>";

  for (let i = 1; i < data.length; i++) {
    html += "<tr>";
    for (let j = 0; j < data[i].length; j++) {
      if (j === 0) {
        html += `<td>${data[i][j]}</td>`;
      } else {
        html += `
          <td contenteditable="true"
              onblur="updateCell(this)"
              data-student="${data[i][0]}"
              data-lecture="${data[0][j]}">
            ${data[i][j] || ""}
          </td>`;
      }
    }
    html += "</tr>";
  }
  html += "</table>";

  document.getElementById("tableContainer").innerHTML = html;
}

async function updateCell(cell) {
  if (!teacher || !subject) return;

  await fetch(SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "updateAttendance",
      subject: subject,
      studentName: cell.dataset.student,
      lecture: cell.dataset.lecture,
      value: cell.innerText.trim(),
      username: teacher.username,
      password: teacher.password
    })
  });
}
