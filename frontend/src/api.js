
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function analyzeClientMessage(message) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });
  } catch {
    throw new Error(
      "Could not connect to the backend server. Please try again."
    );
  }

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const detail =
      data && typeof data.detail === "string"
        ? data.detail
        : `Request failed (HTTP ${response.status}). Please try again.`;

    throw new Error(detail);
  }

  return data;
}
