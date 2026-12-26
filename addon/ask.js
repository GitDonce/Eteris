// A wish to the player, which is started first if it is not there.
export const wish = async (m, start = true) => {
  if (start) await chrome.offscreen.createDocument({ url: 'player.html', reasons: ['AUDIO_PLAYBACK'], justification: 'Plays the radio with no page open' }).catch(() => {}); // there already
  return chrome.runtime.sendMessage({ to: 'player', ...m }).catch(() => undefined);
};
