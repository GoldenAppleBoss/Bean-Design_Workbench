// Scope the legacy palette to component surfaces instead of inverting drawings or photographs.
// New modules use explicit tokens. Leave gradients, SVG/URLs and model colors untouched.
export function themed(css) {
  const pair = (a, b) => "light-dark(" + a + "," + b + ")";
  return css.replace(/([\w-]+)\s*:\s*([^;{}]+)/g, (all, key, value) => {
    if (
      !/^(color|background(-color)?|border(-[a-z]+)?|outline|box-shadow|accent-color|scrollbar-color)$/.test(
        key,
      ) ||
      /url\(/.test(value)
    )
      return all;
    const fg = key === "color",
      line = key.startsWith("border") || key === "outline";
    return (
      key +
      ":" +
      value.replace(/#[a-f\d]{3,8}\b|\b(?:white|black)\b/gi, (hex) => {
        let h =
          hex === "white" ? "fff" : hex === "black" ? "000" : hex.slice(1);
        if (h.length <= 4)
          h = h
            .split("")
            .map((x) => x + x)
            .join("");
        const [r, g, b] = h.match(/../g).map((x) => parseInt(x, 16)),
          l = 0.27 * r + 0.55 * g + 0.18 * b;
        const warm = r - g > 15,
          green = g - r > 25 && g > b,
          blue = b - r > 24 && b > g + 14;
        if (fg) {
          if (l > 193) return hex;
          return pair(
            hex,
            warm
              ? "#ffb590"
              : green
                ? "#65d9bf"
                : blue
                  ? "#9fc8ff"
                  : l < 78
                    ? "#ebedf1"
                    : "#b1bac6",
          );
        }
        if (key === "box-shadow") return pair(hex, "#00000033");
        if (line)
          return pair(
            hex,
            l > 147
              ? "#353a45"
              : warm
                ? "#984737"
                : green
                  ? "#377763"
                  : "#596575",
          );
        if (l < 146) return hex;
        const tint = warm
          ? "#432c26"
          : green
            ? "#153934"
            : blue
              ? "#222f42"
              : l > 249
                ? "#1b1e24"
                : l > 225
                  ? "#242830"
                  : "#363d47";
        return pair(hex, tint + h.slice(6));
      })
    );
  });
}
