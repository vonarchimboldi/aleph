import {fromSavedIds, reviewQuestions, topics} from "./days-1-10-bank.mjs";
import {startReview} from "./cumulative-review.mjs?v=2";

startReview({days:10, fromSavedIds, reviewQuestions, topics});
