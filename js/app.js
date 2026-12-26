async function initTrackerMap() {
  const { Map, Polyline } = await google.maps.importLibrary("maps");
  const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

  const statusEl = document.getElementById("tracker-status");
  const startCenter = { lat: -3.6305, lng: 39.8499 };

  const map = new Map(document.getElementById("tracker-map"), {
    center: startCenter,
    zoom: 15,
    mapId: "DEMO_MAP_ID",
  });

  const marker = new AdvancedMarkerElement({
    map,
    position: startCenter,
    title: "Tracked device",
  });

  const path = [];
  const trail = new Polyline({
    map,
    path,
    strokeColor: "#7be7e7",
    strokeOpacity: 0.9,
    strokeWeight: 4,
  });

  if (!navigator.geolocation) {
    statusEl.textContent = "Geolocation is not supported in this browser.";
    return;
  }

  navigator.geolocation.watchPosition(
    ({ coords }) => {
      const pos = { lat: coords.latitude, lng: coords.longitude };
      marker.position = pos;
      path.push(pos);
      trail.setPath(path);
      map.panTo(pos);
      statusEl.textContent = `Live: ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)} (±${Math.round(coords.accuracy)}m)`;
    },
    (err) => {
      statusEl.textContent = `Location error: ${err.message}`;
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
  );
}

window.initTrackerMap = initTrackerMap;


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

