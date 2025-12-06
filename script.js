const API_URL = "http://127.0.0.1:8000/students/";
const PAGE_SIZE = 5;
let currentPage = 1;
let students = [];

const submitBtn = document.getElementById("submit");
const updateBtn = document.getElementById("update");

async function fetchStudents() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
    students = await res.json();
    populateTable();
  } catch (err) {
    alert("Error fetching students. Make sure backend is running.");
    console.error(err);
  }
}

async function addStudent() {
  const student = getFormData();
  if (!student) return;

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student),
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.detail || "Failed to add student.");
    }
    clearForm();
    fetchStudents();
  } catch (err) {
    alert("Error adding student: " + err.message);
    console.error(err);
  }
}

async function updateStudent() {
  const student = getFormData();
  const studentId = document.getElementById("studentId").value;
  if (!student || !studentId) return;

  try {
    const res = await fetch(API_URL + studentId, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student),
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.detail || "Failed to update student.");
    }
    clearForm();
    submitBtn.style.display = "inline";
    updateBtn.style.display = "none";
    fetchStudents();
  } catch (err) {
    alert("Error updating student: " + err.message);
    console.error(err);
  }
}

async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  try {
    const res = await fetch(API_URL + id, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete student.");
    fetchStudents();
  } catch (err) {
    alert("Error deleting student: " + err.message);
    console.error(err);
  }
}

function getFormData() {
  const first_name = document.getElementById("firstName").value.trim();
  const last_name = document.getElementById("lastName").value.trim();
  const course = document.getElementById("course").value.trim();
  const section = document.getElementById("section").value.trim();

  if (!first_name || !last_name || !course || !section) {
    alert("All fields are required!");
    return null;
  }

  return { first_name, last_name, course, section };
}

function clearForm() {
  document.getElementById("studentId").value = "";
  document.getElementById("firstName").value = "";
  document.getElementById("lastName").value = "";
  document.getElementById("course").value = "";
  document.getElementById("section").value = "";
}

function populateTable() {
  const tbody = document.querySelector("tbody");
  let startIdx = (currentPage - 1) * PAGE_SIZE;
  let pageData = students.slice(startIdx, startIdx + PAGE_SIZE);

  tbody.innerHTML =
    pageData.length > 0
      ? pageData
          .map(
            (s, i) => `<tr>
                <td>${startIdx + i + 1}</td>
                <td>SRS2025 - ${s.id}2025</td>
                <td>${s.first_name}</td>
                <td>${s.last_name}</td>
                <td>${s.course}</td>
                <td>${s.section}</td>
                <td>
                  <button onclick="editStudent(${s.id})">Edit</button>
                  <button onclick="deleteStudent(${s.id})">Delete</button>
                </td>
              </tr>`
          )
          .join("")
      : '<tr><td colspan="7" style="text-align:center;">No records found</td></tr>';

  document.getElementById(
    "pageInfo"
  ).textContent = `Page ${currentPage} of ${Math.ceil(
    students.length / PAGE_SIZE
  )}`;
  document.getElementById("prevPage").disabled = currentPage === 1;
  document.getElementById("nextPage").disabled =
    currentPage === Math.ceil(students.length / PAGE_SIZE);
}

document.getElementById("prevPage").onclick = () => {
  if (currentPage > 1) {
    currentPage--;
    populateTable();
  }
};
document.getElementById("nextPage").onclick = () => {
  if (currentPage < Math.ceil(students.length / PAGE_SIZE)) {
    currentPage++;
    populateTable();
  }
};

window.editStudent = async (id) => {
  try {
    const res = await fetch(API_URL + id);
    if (!res.ok) throw new Error("Failed to fetch student.");
    const s = await res.json();

    document.getElementById("studentId").value = s.id;
    document.getElementById("firstName").value = s.first_name;
    document.getElementById("lastName").value = s.last_name;
    document.getElementById("course").value = s.course;
    document.getElementById("section").value = s.section;

    submitBtn.style.display = "none";
    updateBtn.style.display = "inline";
  } catch (err) {
    alert("Error fetching student for editing: " + err.message);
    console.error(err);
  }
};

submitBtn.onclick = addStudent;
updateBtn.onclick = updateStudent;

fetchStudents();
