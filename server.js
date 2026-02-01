// ⚠️ ใส่ URL ของคุณตรงนี้
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz3QAJ3ca_BL_Y23Sz9wwhslYUccPPf3NMGlHFFzi49PvIGfjsm5kkwjMSUdiaV8_2V/exec';
const ADMIN_PASSWORD = "1234"; // รหัสผ่าน Admin

function switchTab(page) {
    document.querySelectorAll('.page-section').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    event.target.classList.add('active');
}

function getCheckedValues(name) {
    return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`)).map(cb => cb.value).join(', ');
}

function submitApplication() {
    const form = document.getElementById('appForm');
    if (!form.checkValidity()) {
        alert("กรุณากรอกข้อมูลให้ครบถ้วน");
        return;
    }

    const formData = new FormData(form);
    const data = {};
    let pdfHtml = '<table style="width:100%; border-collapse:collapse; font-size:12px;">';

    formData.forEach((value, key) => {
        if (!data[key]) data[key] = value;
    });

    // ดึงค่า Checkbox เอง
    data.course_option = getCheckedValues('course_option');
    data.field_option = getCheckedValues('field_option');
    data.grad_level = getCheckedValues('grad_level');

    // สร้างเนื้อหา PDF
    for (const [key, val] of Object.entries(data)) {
        if(val) {
            pdfHtml += `<tr><td style="border:1px solid #ccc; padding:5px; width:40%;"><b>${key}</b></td><td style="border:1px solid #ccc; padding:5px;">${val}</td></tr>`;
        }
    }
    pdfHtml += '</table>';
    document.getElementById('pdf-content-body').innerHTML = pdfHtml;

    const btn = document.querySelector('.btn-save');
    btn.innerText = "⏳ กำลังบันทึกและสร้าง PDF...";
    btn.disabled = true;

    // สร้าง PDF
    const element = document.getElementById('pdf-template');
    html2pdf().set({ margin:0.5, filename:'app.pdf', html2canvas:{scale:2}, jsPDF:{unit:'in', format:'a4'} })
    .from(element).outputPdf('datauristring').then(pdfString => {
        data.pdf = pdfString.split(',')[1];

        // ส่งข้อมูล
        fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).then(() => {
            alert("✅ บันทึกข้อมูลเรียบร้อย!");
            form.reset();
            btn.innerText = "ยืนยันการสมัคร";
            btn.disabled = false;
        }).catch(err => {
            console.error(err);
            alert("เกิดข้อผิดพลาด");
            btn.disabled = false;
        });
    });
}

function checkLogin() {
    if(document.getElementById('admin-pass').value === ADMIN_PASSWORD) {
        document.getElementById('login-part').style.display = 'none';
        document.getElementById('data-part').style.display = 'block';
        loadHistory();
    } else {
        alert("รหัสผ่านผิด");
    }
}

function loadHistory() {
    const tbody = document.getElementById('table-body');
    tbody.innerHTML = '<tr><td colspan="4">กำลังโหลด...</td></tr>';
    
    fetch(SCRIPT_URL).then(res => res.json()).then(data => {
        tbody.innerHTML = '';
        data.forEach(row => {
            // row[49] คือลิงก์ PDF (ช่องสุดท้าย)
            let link = row[49] ? `<a href="${row[49]}" target="_blank" style="color:red; font-weight:bold;">📄 PDF</a>` : '-';
            let tr = `<tr><td>${row[0] || '-'}</td><td>${row[5]} ${row[6]}</td><td>${row[2]}</td><td>${link}</td></tr>`;
            tbody.innerHTML += tr;
        });
    });
}