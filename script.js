// الموظفين فارغون، المدير يضيفهم فقط
let employees = [];

let isClockedIn = false;

// مفتاحك الشخصي للـ ChatGPT API (تجربة شخصية فقط)
const OPENAI_KEY = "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";

// تسجيل الدخول
function login() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  const role = document.getElementById('role').value;

  if(username === "" || password === "") {
    alert("الرجاء إدخال اسم المستخدم وكلمة المرور");
    return;
  }

  if(role === "employee") {
    document.getElementById('loginPage').style.display = "none";
    document.getElementById('employeeDashboard').style.display = "flex";
    startCamera();
  } else {
    document.getElementById('loginPage').style.display = "none";
    document.getElementById('adminDashboard').style.display = "flex";
    renderEmployeeTable();
  }
}

// تشغيل كاميرا الموظف
function startCamera() {
  const video = document.getElementById('video');
  if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => { video.srcObject = stream; })
      .catch(err => { alert("لا يمكن الوصول للكاميرا"); });
  }
}

// التقاط صورة
function takePhoto() {
  const canvas = document.getElementById('canvas');
  const video = document.getElementById('video');
  canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
  alert("تم التقاط الصورة!");
  const imageData = canvas.toDataURL('image/png');
  checkEmployeeFace(imageData);
}

// التحقق من الصورة عبر ChatGPT API (تجربة)
async function checkEmployeeFace(imageData) {
  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5",
        messages: [{ role: "user", content: "تحقق من صورة الموظف: " + imageData }]
      })
    });

    const data = await response.json();
    alert("نتيجة التحقق: " + data.choices[0].message.content);
  } catch (error) {
    alert("حدث خطأ أثناء التحقق من الصورة");
    console.error(error);
  }
}

// تسجيل حضور الموظف
function clockIn() {
  if(!isClockedIn) {
    isClockedIn = true;
    alert("تم تسجيل حضورك");
    logAttendance("حضور");
  } else {
    alert("لقد سجلت حضورك مسبقًا");
  }
}

// تسجيل خروج الموظف
function clockOut() {
  if(isClockedIn) {
    isClockedIn = false;
    alert("تم تسجيل خروجك");
    logAttendance("خروج");
  } else {
    alert("لم تسجل حضورك بعد");
  }
}

// تسجيل الحضور في السجل
function logAttendance(type) {
  const log = document.getElementById("attendanceLog");
  const time = new Date().toLocaleString();
  const li = document.createElement("li");
  li.textContent = `${type} - ${time}`;
  log.appendChild(li);
}

// التنقل بين أقسام الموظف
function showSection(sectionId) {
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("records").style.display = "none";
  document.getElementById(sectionId).style.display = "block";
}

// التنقل بين أقسام المدير
function showSectionAdmin(sectionId) {
  document.getElementById("employeeList").style.display = "none";
  document.getElementById("addEmployee").style.display = "none";
  document.getElementById("reports").style.display = "none";
  document.getElementById(sectionId).style.display = "block";
}

// عرض قائمة الموظفين في الجدول
function renderEmployeeTable() {
  const tbody = document.getElementById("employeeTable");
  tbody.innerHTML = "";
  employees.forEach((emp, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${emp.name}</td>
      <td>${emp.present}</td>
      <td>${emp.absent}</td>
      <td>${emp.rating}</td>
      <td><button class="btn-primary" onclick="viewEmployee(${index})">عرض</button></td>
    `;
    tbody.appendChild(tr);
  });
}

// عرض بيانات موظف
function viewEmployee(index) {
  const emp = employees[index];
  alert(`اسم الموظف: ${emp.name}\nالحضور: ${emp.present}\nالغياب: ${emp.absent}\nالتقييم: ${emp.rating}`);
}

// إضافة موظف جديد
function addEmployee() {
  const name = document.getElementById("newEmployeeName").value.trim();
  if(name === "") {
    alert("الرجاء إدخال اسم الموظف");
    return;
  }
  employees.push({ name, present: 0, absent: 0, rating: "جديد" });
  document.getElementById("newEmployeeName").value = "";
  alert("تم إضافة الموظف بنجاح!");
  renderEmployeeTable();
}

// إنشاء تقرير
function generateReport() {
  const reportDiv = document.getElementById("reportContent");
  let html = "<ul>";
  employees.forEach(emp => {
    html += `<li>${emp.name}: حضور ${emp.present} أيام، غياب ${emp.absent} أيام، تقييم: ${emp.rating}</li>`;
  });
  html += "</ul>";
  reportDiv.innerHTML = html;
}