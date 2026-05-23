export async function getPresignedUrl(filename, filetype) {
  const API_URL = import.meta.env.VITE_API_URL;
  if (!API_URL) {
    throw new Error("VITE_API_URL is not defined. Please check your .env file.");
  }
  const res = await fetch(`${API_URL}/upload`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename, filetype }),
  });
  if (!res.ok) throw new Error("Failed to get presigned URL");
  return res.json();
}

export async function uploadToS3(presignedUrl, file) {
  const res = await fetch(presignedUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!res.ok) throw new Error("Failed to upload to S3");
}

export async function fetchImages() {
  const API_URL = import.meta.env.VITE_API_URL;
  if (!API_URL) {
    throw new Error("VITE_API_URL is not defined. Please check your .env file.");
  }
  const res = await fetch(`${API_URL}/images`);
  if (!res.ok) throw new Error("Failed to fetch images");
  return res.json();
}
