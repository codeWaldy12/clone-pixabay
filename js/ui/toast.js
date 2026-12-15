let region = null;

function getRegion() {
  if (!region) {
    region = document.createElement("div");
    region.className = "toast-region";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    document.body.append(region);
  }
  return region;
}

// Notification non bloquante

export function showToast(message, { error = false, duration = 4000 } = {}) {
  const toast = document.createElement("p");
  toast.className = error ? "toast toast-error" : "toast";
  toast.textContent = message;
  getRegion().append(toast);
  setTimeout(() => toast.remove(), duration);
}
