const locationInput = document.querySelector("#location-input");
const locateBtn = document.querySelector("#locate-btn");
const statusText = document.querySelector("#location-status");

async function getPlaceName(lat, lng) {
  const params = new URLSearchParams({
    format: "jsonv2",
    lat,
    lon: lng,
    zoom: "18",
    addressdetails: "1"
  });
  const url = `https://openstreetmap.org{params}`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
      "Accept-Language": "en"
    }
  });

  if (!response.ok) {
    throw new Error(`Reverse geocoding failed (${response.status})`);
  }

  const data = await response.json();
  const addr = data.address || {};

  const town = addr.town || addr.city || addr.municipality;
  const village = addr.village || addr.suburb || addr.neighbourhood || addr.ward;

  const uniqueParts = [town, village]
    .filter(Boolean)
    .filter((part, i, list) => part.toLowerCase() !== list[i - 1]?.toLowerCase());

  return uniqueParts.length > 0 ? uniqueParts.join(", ") : `${lat}, ${lng}`;
}

async function handleSuccess({ coords }) {
  const lat = coords.latitude.toFixed(6);
  const lng = coords.longitude.toFixed(6);
  const accuracy = Math.round(coords.accuracy);

  statusText.textContent = "Looking up place name...";

  try {
    locationInput.value = await getPlaceName(lat, lng);
    statusText.textContent = `Accurate to ~${accuracy} m`;
  } catch {
    locationInput.value = `${lat}, ${lng}`;
    statusText.textContent = `Found coordinates (~${accuracy} m), but could not load place name.`;
  } finally {
    locateBtn.disabled = false;
  }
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

