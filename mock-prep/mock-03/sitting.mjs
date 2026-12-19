import {paper} from "./paper.mjs";
import {startSitting} from "../sitting.mjs?v=10";

startSitting({
  paper,
  paperId: "gate-da-mock-03",
  title: "GATE DA Mock 3",
  loadTags: () => import("./tags.js")
});
