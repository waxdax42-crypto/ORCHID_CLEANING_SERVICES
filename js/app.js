const locationInput = document.querySelector("#location-input");
const locateBtn = document.querySelector("#locate-btn");
const statusText = document.querySelector("#location-status");

function handleSuccess({ coords }) {
  const lat = coords.latitude.toFixed(6);
  const lng = coords.longitude.toFixed(6);
  locationInput.value = `${lat}, ${lng}`;
  statusText.textContent = `Accurate to ~${Math.round(coords.accuracy)} m`;
  locateBtn.disabled = false;
}

function handleError(error) {
  const messages = {
    1: "Blocked by browser or screen overlay. Close floating bubbles/apps and retry.",
    2: "Location unavailable. Turn on device Location/Wi-Fi or type it manually.",
    3: "Timed out. Type your landmark or retry."
  };
  statusText.textContent = messages[error.code] || "Could not get location.";
  locateBtn.disabled = false;
}

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    statusText.textContent = "Geolocation is not supported here. Type it manually.";
    return;
  }

  locateBtn.disabled = true;
  statusText.textContent = "Finding location...";

  navigator.geolocation.getCurrentPosition(
    handleSuccess,
    (err) => {
      if (err.code === 3 || err.code === 2) {
        navigator.geolocation.getCurrentPosition(
          handleSuccess,
          handleError,
          { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 }
        );
      } else {
        handleError(err);
      }
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
  );
});

