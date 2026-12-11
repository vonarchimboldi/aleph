// Add a paper and its actual publication time here when it is ready for learners.
// Add separately published solutions, reviews, or repair plans to that paper's releases.
export const mockTests = [
  {
    id: "gate-da-mock-01", title: "GATE DA Mock 1", kind: "Full GATE DA mock",
    details: "65 questions · 100 marks · 180 minutes",
    paper: {href: "/mock-prep/mock-01/index.html?v=2", publishedAt: "2026-12-10T23:45:00.000Z"},
    flow: "gate-log"
  },
  {
    id: "ml-days-1-3", title: "ML mini-mock · Days 1–3", kind: "Session review",
    details: "15 questions · 25 minutes · Model fit, cross-validation and classification metrics",
    paper: {href: "/review-round2/ml-checks/days-1-3.html", publishedAt: "2026-12-11T00:16:45.000Z"},
    flow: "ml-mini"
  }
];

export const releaseKinds = {
  solutions: "Solutions",
  review: "Review",
  repair: "Remedial plan"
};

export const mockLearners = ["user-priyanka", "user-reviewer", "user-platinum-demo"];
export const mockTabLink = id => "/#mock-tests" + (id ? "/" + encodeURIComponent(id) : "");
export const released = (release, now = Date.now()) => Boolean(release?.href && Date.parse(release.publishedAt) <= now);
export const publishedMocks = (now = Date.now()) => mockTests.filter(mock => released(mock.paper, now));

export function mockReleaseNotices(learner, now = Date.now()) {
  if (!mockLearners.includes(learner)) return [];
  return publishedMocks(now).flatMap(mock => {
    const notice = (kind, release, title, description) => ({
      id: `mock-${mock.id}-${kind}`, version: release.publishedAt, type: "mock-release",
      title, description, href: mockTabLink(mock.id), generatedAt: release.publishedAt
    });
    return [
      notice("paper", mock.paper, `New mock · ${mock.title}`, mock.details),
      ...Object.entries(releaseKinds).flatMap(([kind, label]) => {
        const release = mock.releases?.[kind];
        return released(release, now)
          ? [notice(kind, release, `${label} available · ${mock.title}`, "Open Mock Tests to find this material.")]
          : [];
      })
    ];
  });
}
