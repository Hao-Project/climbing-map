// Web page: puts the shared renderer's map in the page and keeps it fitted to the window.
{
  const pane = document.getElementById("map");
  const fail = (msg) => {
    const p = document.createElement("p");
    p.className = "error";
    p.textContent = msg;
    document.getElementById("panel").prepend(p);
  };

  if (!window.d3 || !window.topojson || !window.GEO || !window.ClimbMap) {
    fail("The map could not load one of its files. Rebuild with `make web`.");
  } else {
    const theme = ClimbMap.themes[ClimbMap.defaultTheme];
    pane.style.setProperty("--map-bg", theme.background);
    const map = ClimbMap.createMap(document.getElementById("map-svg"), { geo: window.GEO, theme });
    const draw = () => map.render(pane.clientWidth, pane.clientHeight);
    const mapResize = new ResizeObserver(draw);
    mapResize.observe(pane);
  }
}
