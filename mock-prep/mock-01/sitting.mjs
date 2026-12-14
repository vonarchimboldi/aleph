import {paper} from "./paper.mjs";
import {startSitting} from "../sitting.mjs?v=7";

startSitting({
  paper,
  paperId: "gate-da-mock-01",
  title: "GATE DA Mock 1",
  loadTags: () => import("./tags.mjs")
});
