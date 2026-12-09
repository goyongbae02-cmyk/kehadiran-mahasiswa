
"use strict";

// =================================
// DATABASE LOCAL STORAGE
// =================================

let students = JSON.parse(
    localStorage.getItem("students") || "[]"
);

let attendance = JSON.parse(
    localStorage.getItem("attendance") || "{}"
);

// =================================
// ELEMENT HTML
// =================================

const studentForm = document.getElementById("studentForm");
const studentList = document.getElementById("studentList");
const recapList = document.getElementById("recapList");
const dateInput = document.getElementById("tanggal");

// =================================
// TANGGAL HARI INI
// =================================

function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

dateInput.value = getToday();

// =================================
// SIMPAN DATABASE
// =================================

function saveData() {
    localStorage.setItem(
        "students",
        JSON.stringify(students)
    );

    localStorage.setItem(
        "attendance",
        JSON.stringify(attendance)
    );
}

// =================================
// ESCAPE HTML
// =================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// =================================
// TAMBAH MAHASISWA
// =================================

studentForm.addEventListener("submit", function(e) {

    e.preventDefault();

    const nim = document.getElementById("nim").value.trim();
    const nama = document.getElementById("nama").value.trim();
    const kelas = document.getElementById("kelas").value.trim();

    if (!nim || !nama || !kelas) {
        alert("Semua data harus diisi!");
        return;
    }

    if (students.some(s => s.nim.toLowerCase() === nim.toLowerCase())) {
        alert("NIM sudah terdaftar!");
        return;
    }

    students.push({
        id: crypto.randomUUID(),
        nim,
        nama,
        kelas
    });

    saveData();

    studentForm.reset();

    renderStudents();
    renderRecap();

    alert("Mahasiswa berhasil ditambahkan!");

});

// =================================
// TAMPILKAN DAFTAR MAHASISWA
// =================================

function renderStudents() {

    studentList.innerHTML = "";

    students.forEach((student, index) => {

        const row = document.createElement("tr");

        const savedStatus =
            attendance[dateInput.value]?.[student.id] || "";

        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${escapeHTML(student.nim)}</td>
            <td>${escapeHTML(student.nama)}</td>
            <td>${escapeHTML(student.kelas)}</td>

            <td>
                <select class="status" data-id="${escapeHTML(student.id)}">
                    <option value="">Pilih</option>
                    <option value="Hadir">Hadir</option>
                    <option value="Izin">Izin</option>
                    <option value="Sakit">Sakit</option>
                    <option value="Alpha">Alpha</option>
                </select>
            </td>

            <td>
                <button class="delete-btn"
                    data-delete="${escapeHTML(student.id)}">
                    Hapus
                </button>
            </td>
        `;

        studentList.appendChild(row);

        row.querySelector(".status").value = savedStatus;

    });

    document.getElementById("totalStudent").textContent =
        students.length;

}

// =================================
// HAPUS MAHASISWA
// =================================

studentList.addEventListener("click", function(e) {

    const button = e.target.closest("[data-delete]");

    if (!button) return;

    const id = button.dataset.delete;

    if (!confirm("Yakin ingin menghapus mahasiswa ini?")) {
        return;
    }

    students = students.filter(s => s.id !== id);

    Object.keys(attendance).forEach(date => {
        delete attendance[date][id];
    });

    saveData();

    renderStudents();
    renderRecap();

});

// =================================
// SIMPAN PRESENSI
// =================================

document.getElementById("saveAttendance")
.addEventListener("click", function() {

    const date = dateInput.value;

    if (!date) {
        alert("Pilih tanggal presensi!");
        return;
    }

    if (students.length === 0) {
        alert("Belum ada mahasiswa!");
        return;
    }

    const selects = document.querySelectorAll(".status");

    for (const select of selects) {

        if (!select.value) {
            alert("Silakan isi semua status kehadiran!");
            return;
        }

    }

    attendance[date] = {};

    selects.forEach(select => {

        attendance[date][select.dataset.id] =
            select.value;

    });

    saveData();

    renderRecap();

    alert("Presensi berhasil disimpan!");

});

// =================================
// REKAP KEHADIRAN
// =================================

function renderRecap() {

    recapList.innerHTML = "";

    let totalHadir = 0;
    let totalIzin = 0;
    let totalSakit = 0;
    let totalAlpha = 0;

    students.forEach((student, index) => {

        let hadir = 0;
        let izin = 0;
        let sakit = 0;
        let alpha = 0;

        Object.values(attendance).forEach(record => {

            const status = record[student.id];

            if (status === "Hadir") hadir++;
            if (status === "Izin") izin++;
            if (status === "Sakit") sakit++;
            if (status === "Alpha") alpha++;

        });

        totalHadir += hadir;
        totalIzin += izin;
        totalSakit += sakit;
        totalAlpha += alpha;

        const total = hadir + izin + sakit + alpha;

        const percentage = total > 0
            ? Math.round(hadir / total * 100)
            : 0;

        const row = document.createElement("tr");

        const values = [
            index + 1,
            student.nim,
            student.nama,
            hadir,
            izin,
            sakit,
            alpha,
            percentage + "%"
        ];

        values.forEach(value => {

            const td = document.createElement("td");

            td.textContent = value;

            row.appendChild(td);

        });

        recapList.appendChild(row);

    });

    document.getElementById("totalStudent").textContent =
        students.length;

    document.getElementById("totalHadir").textContent =
        totalHadir;

    document.getElementById("totalIzin").textContent =
        totalIzin;

    document.getElementById("totalSakit").textContent =
        totalSakit;

    document.getElementById("totalAlpha").textContent =
        totalAlpha;

}

// =================================
// GANTI TANGGAL
// =================================

dateInput.addEventListener("change", function() {
    renderStudents();
});

// =================================
// EXPORT REKAP CSV
// =================================

document.getElementById("exportBtn")
.addEventListener("click", function() {

    const rows = [[
        "NIM",
        "Nama",
        "Kelas",
        "Hadir",
        "Izin",
        "Sakit",
        "Alpha",
        "Persentase"
    ]];

    students.forEach(student => {

        let hadir = 0;
        let izin = 0;
        let sakit = 0;
        let alpha = 0;

        Object.values(attendance).forEach(record => {

            const status = record[student.id];

            if (status === "Hadir") hadir++;
            if (status === "Izin") izin++;
            if (status === "Sakit") sakit++;
            if (status === "Alpha") alpha++;

        });

        const total = hadir + izin + sakit + alpha;

        const percentage = total > 0
            ? Math.round(hadir / total * 100)
            : 0;

        rows.push([
            student.nim,
            student.nama,
            student.kelas,
            hadir,
            izin,
            sakit,
            alpha,
            percentage + "%"
        ]);

    });

    const csv = "\uFEFF" + rows.map(row =>
        row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(";")
    ).join("\r\n");

    const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Rekap-Presensi-Mahasiswa.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

});

// =================================
// MULAI APLIKASI
// =================================

renderStudents();
renderRecap();
