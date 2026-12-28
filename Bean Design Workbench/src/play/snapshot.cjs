// Offline input from https://api-statbotics.popcornpenguins.com/v3/team_events?event=KEY&limit=1000
const fs = require("node:fs");
const data = {};
for (const [year, codes] of [
  [2025, "gagai gadal gagwi gasta gaalb gacmp"],
  [2026, "gadal gagwi gacol gaalb gagai gacmp"],
]) {
  const visits = new Map();
  data[year] = codes.split(" ").map((code, i) => {
    const event = year + code;
    const rows = JSON.parse(
      fs.readFileSync("epa-" + event + ".json", "utf8").replace(/^\uFEFF/, ""),
    );
    rows.sort((a, b) => a.epa.total_points - b.epa.total_points);
    const numbers = rows.map((t) => t.team);
    const sample = rows
      .map(({ epa, week, district, record }) => {
        if (week !== i + 1 || district !== "pch") throw Error(event);
        const { breakdown: b } = epa;
        return [
          epa.total_points,
          b.auto_points,
          b.teleop_points,
          year === 2026 ? b.total_tower : b.barge_points,
          record.qual.rps_per_match,
          b.coral_l1,
          b.coral_l2,
          b.coral_l3,
          b.coral_l4,
          b.net_algae_points,
          b.processor_algae,
        ].slice(0, year === 2026 ? 5 : 11);
      })
      .sort((a, b) => a[0] - b[0]);
    if (sample.flat().some((x) => !Number.isFinite(x))) throw Error(event);
    if (i < 5)
      for (const { team } of rows) {
        if (!visits.has(team)) visits.set(team, []);
        visits.get(team).push(i + 1);
      }
    // Retain only anonymous alliance observations. The neighbourhood uses
    // qualification strength before playoffs, never the final standings.
    const strength = new Map(rows.map((t) => [t.team, t.epa.stats.pre_elim]));
    const matches = JSON.parse(
      fs.readFileSync("matches-" + event + ".json", "utf8"),
    );
    const quals = [],
      elim = [];
    for (const m of matches) {
      if (m.status !== "Completed" || m.event !== event) throw Error(m.key);
      for (const side of ["red", "blue"]) {
        const val = (k) => m.result[side + "_" + k];
        const rating = m.alliances[side].team_keys.reduce(
          (a, t) => a + strength.get(t),
          0,
        );
        const mask = [1, 2, 3].reduce(
          (a, n) => a + (val("rp_" + n) ? 1 << (n - 1) : 0),
          0,
        );
        const win =
          m.result.winner === side ? 3 : m.result.winner === "tie" ? 1 : 0;
        const entry = [
          Math.round(rating * 100) / 100,
          val("score"),
          val("auto_points"),
          year === 2025
            ? val("barge_points")
            : val("auto_tower") + val("endgame_tower"),
          val("no_foul") == null ? null : val("score") - val("no_foul"),
          mask,
          win,
          ...(year === 2025
            ? [1, 2, 3, 4]
                .map((n) => val("coral_l" + n))
                .concat(
                  val("processor_algae"),
                  val("auto_coral_points"),
                  val("net_algae_points"),
                )
            : [val("auto_tower")]),
        ];
        entry.push(+m.alliances[side].team_keys.includes(1833));
        if (!Number.isFinite(rating) || !Number.isFinite(entry[1]))
          throw Error(m.key);
        (m.elim ? elim : quals).push(entry);
      }
    }
    return { event, numbers, sample, quals, elim };
  });
  data[year][0].visits = [...visits.values()];
}
fs.writeFileSync("pch.json", JSON.stringify(data));
