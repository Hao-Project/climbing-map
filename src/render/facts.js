// The words for an area's facts, shared by the hover label (map.js) and the web page's details card
// (app.js), and later the poster's side list, so they read the same everywhere. Each takes an entry
// of build/areas.json's `areas`. Needs symbols.js.
(function () {
  const PITCHES = { single: "single pitch", multi: "multi-pitch", "single multi": "single and multi-pitch" };

  // "single and multi-pitch"; empty for a bouldering-only area, which has no pitches.
  const pitchText = (a) => PITCHES[a.pitches.join(" ")] || "";

  // "Worth a flight for multi-pitch trad", "Regional bouldering".
  const tierText = (a) => `${ClimbMap.TIER_NAMES[a.tier]}${a.tier < 3 ? " for" : ""} ${a.kind}`;

  // Rock, styles and pitches on one line: "sandstone · sport, trad · single pitch".
  const climbingText = (a) => [
    a.rock.map((r) => (r === "other" ? "other rock" : r)).join(", "), a.styles.join(", "), pitchText(a),
  ].filter(Boolean).join(" · ");

  // "Features: steep, pockets"; empty for an area not known for any of them.
  const featuresText = (a) => (a.features.length ? `Features: ${a.features.join(", ")}` : "");

  // The tag on an area with an `access_issue`: part of it, or the way in, is closed for now.
  const ACCESS_TAG = "Access issue";

  // "Best Oct–Apr", "Good year-round".
  const seasonText = (a) => (a.season === "Year-round" ? "Good year-round" : `Best ${a.season}`);

  // A long name on two lines, broken where the lines come out most even: ["Rocky Mountain",
  // "National Park"]. A state in brackets stays with the word before it, a longer bracket starts the
  // second line, and "The" is never left on a line of its own. Null for a name too short to break.
  function wrapName(name) {
    if (name.length < 12) return null;
    const words = name.replace(/ (\([A-Z]{2}\))/g, "\u00a0$1").split(" ");
    const bracket = words.findIndex((w) => w.startsWith("("));
    let best = null;
    for (let i = 1; i < words.length; i++) {
      if (bracket > 0 && i !== bracket) continue;
      const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
      if (lines[0] === "The") continue;
      const longest = Math.max(lines[0].length, lines[1].length);
      if (!best || longest <= best.longest) best = { lines, longest };
    }
    return best && best.lines;
  }

  window.ClimbMap = Object.assign(window.ClimbMap || {}, { wrapName, pitchText, tierText, climbingText, featuresText, seasonText, ACCESS_TAG });
})();
