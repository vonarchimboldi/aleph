import {paper} from "./paper.mjs";
import {startSitting} from "../sitting.mjs?v=10";

startSitting({
  paper,
  paperId: "gate-da-mock-02",
  title: "GATE DA Mock 2",
  loadTags: () => import("./tags.mjs")
});
