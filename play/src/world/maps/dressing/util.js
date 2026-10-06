// Helpers for the set-dressing files.

// A talk/examine script that says the next group of lines each time.
export function rotating(...groups) {
  let i = 0;
  return (api) => api.say(groups[i++ % groups.length]);
}
