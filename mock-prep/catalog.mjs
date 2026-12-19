import {forecastPrepared} from "./forecast-release.js";

export const releaseKinds = {
  solutions: "Solutions",
  review: "Review",
  repair: "Remedial plan"
};

export const mockLearners = ["user-priyanka", "user-reviewer", "user-platinum-demo"];
export const mockTabLink = id => "/#mock-tests" + (id ? "/" + encodeURIComponent(id) : "");
export const released = (release, now = Date.now()) => Boolean(release?.href && Date.parse(release.publishedAt) <= now);

export async function loadMockTests() {
  const response = await fetch(new URL("./catalog.json", import.meta.url));
  if (!response.ok) throw new Error("Cannot load the mock catalog.");
  const entries = await response.json();
  if (!Array.isArray(entries)) throw new Error("Invalid mock catalog.");
  return entries.filter(mock => released(mock.paper)&&forecastPrepared(mock));
}
