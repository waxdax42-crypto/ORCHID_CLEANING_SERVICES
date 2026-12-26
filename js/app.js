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

