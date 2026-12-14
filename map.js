"use strict";

(() => {
  const japan = [[24.1, 122.7], [45.7, 146]];
  const chinaBounds = [[18, 73.5], [53.6, 135.1]];
  const maps = new WeakMap();

  function createMap(element, china) {
    const maxZoom = china ? 19 : 18;
    const map = L.map(element, {
      minZoom: 3,
      maxZoom,
      zoomControl: false,
      attributionControl: false,
    }).setView(china ? [31.23, 121.48] : [36.2, 138], 5);

    L.control.zoom(china ? {zoomInTitle: "放大", zoomOutTitle: "缩小"} :
      {zoomInTitle: "拡大", zoomOutTitle: "縮小"}).addTo(map);
    L.control.scale({imperial: false}).addTo(map);
    const tileUrl = china ? "https://tile.openstreetmap.org/{z}/{x}/{y}.png" :
      "https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png";
    const tiles = L.tileLayer(tileUrl, {
      minZoom: 3,
      maxZoom,
      noWrap: true,
    });
    const status = document.getElementById("map-tile-error");
    let loaded = false;
    let failed = false;
    tiles.on("loading", () => {
      loaded = false;
      failed = false;
      status.hidden = true;
    });
    tiles.on("tileload", () => { loaded = true; });
    tiles.on("tileerror", () => { failed = true; });
    tiles.on("load", () => { status.hidden = loaded || !failed; });
    return {map, tiles, route: L.layerGroup().addTo(map)};
  }

  function addRoute(route, stops, onSelect) {
    route.clearLayers();
    if (stops.length > 1) {
      L.polyline(stops.map(day => day.coordinates), {
        color: "#215878", weight: 3, opacity: .9, dashArray: "5 6", interactive: false,
      }).addTo(route);
    }

    stops.forEach((day, index) => {
      const dot = document.createElement("span");
      dot.className = "map-pin-dot";
      dot.textContent = index + 1;
      const marker = L.marker(day.coordinates, {
        icon: L.divIcon({className: "map-pin", html: dot, iconSize: [36, 36], iconAnchor: [18, 18]}),
        title: day.place,
      }).addTo(route);
      marker.on("click", () => onSelect(day));
      const target = marker.getElement();
      target.dataset.stop = day.date;
      target.setAttribute("aria-label", day.place);
      target.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          onSelect(day);
        }
      });
    });
  }

  window.renderJourneyMap = (element, stops, wholeCountry, onSelect, china) => {
    let state = maps.get(element);
    if (!state) {
      state = createMap(element, china);
      maps.set(element, state);
    }

    const changed = state.stops !== stops;
    if (changed) {
      state.stops = stops;
      addRoute(state.route, stops, onSelect);
    }

    element.classList.toggle("map-overview", wholeCountry);
    state.map.invalidateSize({pan: false, debounceMoveend: true});
    if (changed || state.wholeCountry !== wholeCountry) {
      state.wholeCountry = wholeCountry;
      const bounds = wholeCountry || !stops.length ? (china ? chinaBounds : japan) : stops.map(day => day.coordinates);
      state.map.fitBounds(bounds, {padding: [45, 48], maxZoom: china ? 13 : 11, animate: false});
    }
    if (!state.map.hasLayer(state.tiles)) state.tiles.addTo(state.map);
  };

  window.revealJourneyStop = (element, coordinates) => {
    maps.get(element)?.map.panInside(coordinates, {padding: [32, 36]});
  };
})();
