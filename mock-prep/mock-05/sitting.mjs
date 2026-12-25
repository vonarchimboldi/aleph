import {paper} from "./paper.mjs";
import {startSitting} from "../sitting.mjs?v=10";

startSitting({
  paper,
  paperId: "gate-da-mock-05",
  title: "GATE DA Mock 5",
  loadTags: () => import("./tags.js")
});
