// The words for an area's facts, shared by the hover label (map.js) and the web page's details card
// (app.js), and later the poster's side list, so they read the same everywhere. Each takes an entry
// of build/ranked-areas.json's `areas`. Needs symbols.js.
(function () {
  const PITCHES = { single: "single pitch", multi: "multi-pitch", "single multi": "single and multi-pitch" };

  // "single and multi-pitch"; empty for a bouldering-only area, which has no pitches.
  const pitchText = (a) => PITCHES[a.pitches.join(" ")] || "";

  // "Iconic · rank 7", "Regional · ranks 76–100".
  const rankText = (a) => {
    const ranks = a.rank_min === a.rank_max ? `rank ${a.rank_label}` : `ranks ${a.rank_label}`;
    return `${ClimbMap.TIER_NAMES[a.tier] || `Tier ${a.tier}`} · ${ranks}`;
  };

  // Rock, styles and pitches on one line: "sandstone · sport, trad · single pitch".
  const climbingText = (a) => [
    a.rock.map((r) => (r === "other" ? "other rock" : r)).join(", "), a.styles.join(", "), pitchText(a),
  ].filter(Boolean).join(" · ");

  // "Features: steep, pockets"; empty for an area not known for any one shape of climbing.
  const featuresText = (a) => (a.features.length ? `Features: ${a.features.join(", ")}` : "");

  // "Best Oct–Apr", "Good year-round".
  const seasonText = (a) => (a.season === "Year-round" ? "Good year-round" : `Best ${a.season}`);

  window.ClimbMap = Object.assign(window.ClimbMap || {}, { pitchText, rankText, climbingText, featuresText, seasonText });
})();
