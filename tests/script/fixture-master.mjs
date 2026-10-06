// fixture.mjs relaxed to what master does (the trial shows in the quest log
// as soon as Milo's door is done). story-check should PASS master on this;
// it exists to show the failure on fixture.mjs is the spoiler and nothing else.

import fixture from './fixture.mjs';

export default {
  ...fixture,
  quests: fixture.quests.map((q) => (q.id === 's1_hilaria' ? { ...q, showAfter: 'milo.door', requires: [] } : q)),
};
