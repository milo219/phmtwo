function handleUpload(input) {
  if (input.files.length > 0) {
    const file = input.files[0];
    const fileURL = URL.createObjectURL(file);

    if (file.type === "application/pdf") {
      // render PDF halaman 1
      const loadingTask = pdfjsLib.getDocument(fileURL);
      loadingTask.promise.then(pdf => {
        pdf.getPage(1).then(page => {
          const viewport = page.getViewport({ scale: 2 });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          canvas.width = viewport.width;
          canvas.height = viewport.height;

          page.render({ canvasContext: context, viewport: viewport }).promise.then(() => {
            const img = new Image();
            img.onload = () => addImageToLayer(img, input);
            img.src = canvas.toDataURL();
          });
        });
      });
    } else {
      // upload gambar biasa
      const reader = new FileReader();
      reader.onload = e => {
        const imageObj = new Image();
        imageObj.onload = () => addImageToLayer(imageObj, input);
        imageObj.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }

    // hanya sekali tambahin input baru
    if (!input.dataset.next) {
      const nextLabel = String.fromCharCode(nextCharCode++);
      const newInput = document.createElement('label');
      newInput.innerHTML = `Upload Image ${nextLabel}: <input type="file" onchange="handleUpload(this)">`;
      uploadsDiv.appendChild(newInput);

      input.dataset.next = "true";
    }
  }
}

// ===== ADD IMAGE TO LAYER =====
function addImageToLayer(img, input) {
  // Scale supaya tinggi = 5000 px
  const scaleFactor = tinggiKanvasPx / img.height;

  const konvaImage = new Konva.Image({
    image: img,
    x: 60,
    y: 0,
    scaleX: scaleFactor,
    scaleY: scaleFactor,
    opacity: 0.8,
    draggable: true
  });

  const tr = new Konva.Transformer({ nodes: [konvaImage] });

  layer.add(konvaImage);
  layer.add(tr);
  layer.draw();

  uploadedImages.push({ konvaImage, tr, input });
  lastImage = konvaImage;

  // kalau sebelumnya sudah ada tombol delete, hapus dulu
  const oldBtn = input.parentNode.querySelector(".delete-btn");
  if (oldBtn) oldBtn.remove();

  // buat tombol delete
  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete";
  deleteBtn.className = "delete-btn";
  deleteBtn.onclick = () => {
    konvaImage.destroy();
    tr.destroy();
    layer.draw();

    // reset input biar bisa upload ulang
    input.value = "";

    // hapus tombol delete
    deleteBtn.remove();

    // buang dari array
    uploadedImages = uploadedImages.filter(obj => obj.konvaImage !== konvaImage);
  };
  input.parentNode.appendChild(deleteBtn);
}
