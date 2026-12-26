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

const locationInput = document.querySelector("#location-field");
const detectBtn = document.querySelector("#detect-location");
const statusText = document.querySelector("#location-status");

function fillLocation() {
  if (!navigator.geolocation) {
    statusText.textContent = "Geolocation is not supported in this browser.";
    return;
  }

  detectBtn.disabled = true;
  statusText.textContent = "Getting location...";

  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      const lat = coords.latitude.toFixed(6);
      const lng = coords.longitude.toFixed(6);
      locationInput.value = `${lat}, ${lng}`;
      statusText.textContent = `Accuracy: ~${Math.round(coords.accuracy)}m`;
      detectBtn.disabled = false;
    },
    (err) => {
      const messages = {
        1: "Permission denied. Allow location access or type it manually.",
        2: "Location unavailable right now. Try again outdoors.",
        3: "Timed out waiting for GPS. Try again.",
      };
      statusText.textContent = messages[err.code] || "Could not read location.";
      locationInput.readOnly = false;
      detectBtn.disabled = false;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
}

detectBtn.addEventListener("click", fillLocation);

