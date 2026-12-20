// ===== 설정 =====
const MAX_FILES = 20;
const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

// ===== 상태 =====
// { id, file, url } 형태로 저장
let photos = [];
let nextId = 1;

// ===== DOM =====
const dropZone = document.getElementById("dropZone");
const fileInput = document.getElementById("fileInput");
const previewList = document.getElementById("previewList");
const countLabel = document.getElementById("countLabel");
const clearBtn = document.getElementById("clearBtn");
const uploadBtn = document.getElementById("uploadBtn");
const message = document.getElementById("message");
const progressWrap = document.getElementById("progressWrap");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");

// ===== 메시지 표시 =====
function showMessage(text, type = "") {
  message.textContent = text;
  message.className = "message" + (type ? " " + type : "");
}

// ===== 파일 추가 =====
function addFiles(fileList) {
  const errors = [];
  let added = 0;

  for (const file of fileList) {
    if (photos.length >= MAX_FILES) {
      errors.push(`최대 ${MAX_FILES}장까지만 올릴 수 있어요.`);
      break;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      errors.push(`"${file.name}"은(는) 지원하지 않는 형식이에요.`);
      continue;
    }
    if (file.size > MAX_SIZE) {
      errors.push(`"${file.name}"은(는) 10MB를 넘어요.`);
      continue;
    }
    photos.push({ id: nextId++, file, url: URL.createObjectURL(file) });
    added++;
  }

  if (errors.length) {
    showMessage(errors.join(" "), "error");
  } else if (added) {
    showMessage(`사진 ${added}장을 추가했어요.`, "success");
  }

  render();
}

// ===== 파일 삭제 =====
function removePhoto(id) {
  const target = photos.find((p) => p.id === id);
  if (target) URL.revokeObjectURL(target.url);
  photos = photos.filter((p) => p.id !== id);
  showMessage("");
  render();
}

function clearPhotos() {
  photos.forEach((p) => URL.revokeObjectURL(p.url));
  photos = [];
  showMessage("");
  render();
}

// ===== 화면 그리기 =====
function render() {
  previewList.innerHTML = "";

  photos.forEach((photo, index) => {
    const li = document.createElement("li");
    li.className = "preview-item";

    const img = document.createElement("img");
    img.src = photo.url;
    img.alt = photo.file.name;

    const order = document.createElement("span");
    order.className = "order";
    order.textContent = index + 1;

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = photo.file.name;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-btn";
    removeBtn.textContent = "✕";
    removeBtn.setAttribute("aria-label", `${photo.file.name} 삭제`);
    removeBtn.addEventListener("click", () => removePhoto(photo.id));

    li.append(img, order, name, removeBtn);
    previewList.appendChild(li);
  });

  countLabel.textContent = `선택한 사진 ${photos.length}장`;
  clearBtn.disabled = photos.length === 0;
  uploadBtn.disabled = photos.length === 0;
}

// ===== 업로드 (모의) =====
// 실제 서버 전송/영상 제작은 구현하지 않고 진행률만 흉내냅니다.
// 실제 서버를 붙일 때는 아래 FormData를 fetch로 전송하면 됩니다.
function uploadPhotos() {
  const formData = new FormData();
  photos.forEach((p) => formData.append("photos", p.file));
  // 예) fetch("/api/upload", { method: "POST", body: formData });

  uploadBtn.disabled = true;
  clearBtn.disabled = true;
  progressWrap.hidden = false;
  showMessage("사진을 업로드하는 중이에요...");

  let percent = 0;
  const timer = setInterval(() => {
    percent = Math.min(100, percent + Math.floor(Math.random() * 12) + 4);
    progressFill.style.width = percent + "%";
    progressText.textContent = percent + "%";

    if (percent >= 100) {
      clearInterval(timer);
      showMessage(
        `사진 ${photos.length}장 업로드 완료! (영상 제작 기능은 준비 중이에요)`,
        "success"
      );
      uploadBtn.disabled = false;
      clearBtn.disabled = false;
    }
  }, 150);
}

// ===== 이벤트 =====
fileInput.addEventListener("change", (e) => {
  addFiles(e.target.files);
  fileInput.value = ""; // 같은 파일을 다시 고를 수 있도록 초기화
});

["dragenter", "dragover"].forEach((type) =>
  dropZone.addEventListener(type, (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  })
);

["dragleave", "drop"].forEach((type) =>
  dropZone.addEventListener(type, (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
  })
);

dropZone.addEventListener("drop", (e) => addFiles(e.dataTransfer.files));

clearBtn.addEventListener("click", clearPhotos);
uploadBtn.addEventListener("click", uploadPhotos);

render();
