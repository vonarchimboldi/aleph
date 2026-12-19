import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {forecastPrepared} from '../mock-prep/forecast-release.js';

const learners = ['user-priyanka','user-reviewer','user-platinum-demo'];
const labels = {solutions:'Solutions',review:'Review',repair:'Remedial plan'};
let entries;

export async function mockReleaseNotices(learner, now = Date.now()) {
  if (!learners.includes(learner)) return [];
  if (!entries) {
    try {
      entries = JSON.parse(await readFile(join(process.cwd(),'mock-prep','catalog.json'),'utf8'));
    } catch {
      // Keep the existing notification feeds available if the deployment lacks the catalog.
      console.error('Mock release catalog unavailable.');
      return [];
    }
  }
  const ready = release => release?.href && Date.parse(release.publishedAt) <= now;
  return entries.filter(mock => ready(mock.paper)&&forecastPrepared(mock)).flatMap(mock => {
    const makeNotice = (kind, release, title, description) => ({
      id:`mock-${mock.id}-${kind}`,version:release.publishedAt,type:'mock-release',title,description,
      href:'/#mock-tests/'+encodeURIComponent(mock.id),generatedAt:release.publishedAt
    });
    return [
      makeNotice('paper',mock.paper,'New mock · '+mock.title,mock.details),
      ...Object.entries(labels).flatMap(([kind,label]) => {
        const release=mock.releases?.[kind];
        return ready(release) ? [makeNotice(kind,release,`${label} available · ${mock.title}`,'Open Mock Tests to find this material.')] : [];
      })
    ];
  });
}
