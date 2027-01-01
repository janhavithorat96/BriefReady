export async function analyzeClientMessage(message) {
  let response;

  try {
    response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });
  } catch {
    throw new Error("Could not connect to the backend server. Make sure FastAPI is running on port 8000.");
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail = data && typeof data.detail === "string"
      ? data.detail
      : `Request failed (HTTP ${response.status}). Please try again.`;
    throw new Error(detail);
  }

  return data;
}
