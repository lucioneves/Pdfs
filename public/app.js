const fileInput = document.querySelector("#file-input");
const dropzone = document.querySelector("#dropzone");
const fileSection = document.querySelector("#file-section");
const fileList = document.querySelector("#file-list");
const fileCount = document.querySelector("#file-count");
const formMessage = document.querySelector("#form-message");
const mergeButton = document.querySelector("#merge-button");
const clearButton = document.querySelector("#clear-button");

let files = [];
let nextFileId = 0;
let isMerging = false;

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function showMessage(message, type = "error") {
  formMessage.textContent = message;
  formMessage.className = `form-message ${type}`;
  formMessage.hidden = false;
}

function clearMessage() {
  formMessage.textContent = "";
  formMessage.className = "form-message";
  formMessage.hidden = true;
}

function renderFiles() {
  fileSection.hidden = files.length === 0;
  fileCount.textContent = `${files.length} ${files.length === 1 ? "arquivo" : "arquivos"}`;
  mergeButton.disabled = files.length < 2 || isMerging;
  fileList.replaceChildren();

  files.forEach(({ id, file }, index) => {
    const row = document.createElement("li");
    row.className = "file-row";

    const badge = document.createElement("span");
    badge.className = "pdf-icon";
    badge.textContent = "PDF";
    badge.setAttribute("aria-hidden", "true");

    const details = document.createElement("div");
    details.className = "file-details";
    const name = document.createElement("div");
    name.className = "file-name";
    name.textContent = file.name;
    const size = document.createElement("div");
    size.className = "file-size";
    size.textContent = formatFileSize(file.size);
    details.append(name, size);

    const actions = document.createElement("div");
    actions.className = "file-actions";
    actions.append(
      createActionButton("↑", `Mover ${file.name} para cima`, index === 0, () => moveFile(id, -1)),
      createActionButton("↓", `Mover ${file.name} para baixo`, index === files.length - 1, () => moveFile(id, 1)),
      createActionButton("×", `Remover ${file.name}`, false, () => removeFile(id), "remove")
    );

    row.append(badge, details, actions);
    fileList.append(row);
  });
}

function createActionButton(label, accessibleName, disabled, onClick, className = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `icon-button ${className}`.trim();
  button.textContent = label;
  button.setAttribute("aria-label", accessibleName);
  button.disabled = disabled || isMerging;
  button.addEventListener("click", onClick);
  return button;
}

function addFiles(selectedFiles) {
  clearMessage();
  const rejected = [];

  for (const file of selectedFiles) {
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      rejected.push(file.name);
      continue;
    }

    files.push({ id: nextFileId++, file });
  }

  renderFiles();
  fileInput.value = "";

  if (rejected.length > 0) {
    showMessage(`Estes arquivos não parecem ser PDFs e não foram adicionados: ${rejected.join(", ")}.`);
  }
}

function moveFile(id, direction) {
  const currentIndex = files.findIndex((entry) => entry.id === id);
  const targetIndex = currentIndex + direction;
  if (currentIndex < 0 || targetIndex < 0 || targetIndex >= files.length) return;

  [files[currentIndex], files[targetIndex]] = [files[targetIndex], files[currentIndex]];
  clearMessage();
  renderFiles();
}

function removeFile(id) {
  files = files.filter((entry) => entry.id !== id);
  clearMessage();
  renderFiles();
}

fileInput.addEventListener("change", (event) => {
  addFiles(Array.from(event.target.files || []));
});

clearButton.addEventListener("click", () => {
  files = [];
  clearMessage();
  renderFiles();
});

dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("is-dragging");
});

dropzone.addEventListener("dragleave", (event) => {
  if (!dropzone.contains(event.relatedTarget)) {
    dropzone.classList.remove("is-dragging");
  }
});

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("is-dragging");
  addFiles(Array.from(event.dataTransfer?.files || []));
});

mergeButton.addEventListener("click", async () => {
  if (files.length < 2 || isMerging) return;

  isMerging = true;
  clearMessage();
  mergeButton.querySelector("span").textContent = "Unificando...";
  renderFiles();

  try {
    const mergedPdf = await PDFLib.PDFDocument.create();

    for (const { file } of files) {
      let sourcePdf;
      try {
        sourcePdf = await PDFLib.PDFDocument.load(await file.arrayBuffer());
      } catch {
        throw new Error(`Não foi possível abrir "${file.name}". Verifique se o arquivo é um PDF válido e não está protegido por senha.`);
      }

      const pageIndices = sourcePdf.getPageIndices();
      const copiedPages = await mergedPdf.copyPages(sourcePdf, pageIndices);
      for (const page of copiedPages) {
        mergedPdf.addPage(page);
      }
    }

    const bytes = await mergedPdf.save();
    const downloadUrl = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = "documentos-unificados.pdf";
    document.body.append(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    showMessage("PDF unificado e baixado com sucesso.", "success");
  } catch (error) {
    showMessage(error instanceof Error ? error.message : "Ocorreu um erro ao unificar os arquivos.");
  } finally {
    isMerging = false;
    mergeButton.querySelector("span").textContent = "Unificar PDFs";
    renderFiles();
  }
});

renderFiles();
