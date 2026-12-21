import {paper} from "./paper.mjs";
import {startSitting} from "../sitting.mjs?v=10";

startSitting({
  paper,
  paperId: "gate-da-mock-04",
  title: "GATE DA Mock 4",
  loadTags: () => import("./tags.js")
});
