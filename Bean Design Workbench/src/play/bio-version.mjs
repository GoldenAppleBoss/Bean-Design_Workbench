// V3.1 shipped under the integer file key 3. V1 uses its standalone viewer.
export const bioVersions = [
  6.7, 6.6, 6.5, 6.4, 6.3, 6.2, 6.1, 6, 5.9, 5.8, 5.7, 5.6, 5.5, 5.4, 5.3, 5.2,
  5.1, 5, 4, 3, 2,
];
export const currentBio = bioVersions[0];
export const bioName = "BioBean v" + currentBio;
export const bioStep = "BioBean-v" + currentBio + ".step.json";
export const selectBio = (rev) =>
  rev === 3.1 ? 3 : bioVersions.includes(rev) ? rev : currentBio;
