const readAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read image"));
    reader.readAsDataURL(blob);
  });

export const compressImage = (
  file,
  { maxDimension = 1280, quality = 0.8 } = {},
) =>
  new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please select an image file"));
      return;
    }
    if (file.type === "image/gif") {
      readAsDataUrl(file).then(resolve, reject);
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(imageUrl);
      const scale = Math.min(
        1,
        maxDimension / Math.max(image.naturalWidth, image.naturalHeight),
      );
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        readAsDataUrl(file).then(resolve, reject);
        return;
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        async (compressedBlob) => {
          if (!compressedBlob) {
            reject(new Error("Unable to compress image"));
            return;
          }

          try {
            resolve(
              await readAsDataUrl(
                compressedBlob.size < file.size ? compressedBlob : file,
              ),
            );
          } catch (error) {
            reject(error);
          }
        },
        "image/webp",
        quality,
      );
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      reject(new Error("Unable to load image"));
    };
    image.src = imageUrl;
  });
