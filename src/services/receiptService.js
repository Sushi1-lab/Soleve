const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_BASE64_LENGTH = 280000;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const compressReceipt = async (file) => {
  if (!file) {
    throw new Error("Please upload a payment receipt.");
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Only JPG, PNG, and WEBP images are allowed.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Receipt image must not exceed 10 MB.");
  }

  const imageUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();

      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error("Unable to read the receipt image."));

      img.src = imageUrl;
    });

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Image compression is unavailable.");
    }

    const maxDimension = 1600;

    const scale = Math.min(
      maxDimension / image.width,
      maxDimension / image.height,
      1
    );

    canvas.width = Math.max(
      1,
      Math.round(image.width * scale)
    );

    canvas.height = Math.max(
      1,
      Math.round(image.height * scale)
    );

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
      image,
      0,
      0,
      canvas.width,
      canvas.height
    );

    let quality = 0.85;
    let compressed = canvas.toDataURL("image/jpeg", quality);

    while (
      compressed.length > MAX_BASE64_LENGTH &&
      quality > 0.35
    ) {
      quality -= 0.1;
      compressed = canvas.toDataURL(
        "image/jpeg",
        quality
      );
    }

    if (compressed.length > MAX_BASE64_LENGTH) {
      throw new Error(
        "Receipt is too large. Please upload a smaller, readable image."
      );
    }

    return compressed;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
};
