const playlist = [
  // --- 1. Love ---
  { id: '96N51tUchHE', title: 'Enchanted', collection: 'Love' },
  { id: 'pcHHyi9Wdts', title: 'Everything Has Changed', collection: 'Love' },
  { id: 'OuFnpmGwg5k', title: 'Invisible String', collection: 'Love' },
  { id: 'x3Ipm2gI1bM', title: 'You Are in Love', collection: 'Love' },
  { id: 'tgVYh94QH8k', title: 'Lover', collection: 'Love' },
  { id: 'DzCGD9PO1Dg', title: 'Mine', collection: 'Love' },
  { id: 'HkAB1Gavw1Y', title: 'Daylight', collection: 'Love' },
  { id: 'LfJ_Rx9PTwg', title: 'Timeless', collection: 'Love' },
  { id: 'fwma5KbLL7I', title: 'So High School', collection: 'Love' },
  { id: 'UdUKBLf9uJQ', title: 'Call It What You Want', collection: 'Love' },
  { id: '8N_j9V8MhLo', title: 'Sweet Nothing', collection: 'Love' },
  { id: 'qL3NKbMScco', title: 'Paper Rings', collection: 'Love' },
  { id: 'iMMUAd66vxo', title: 'The Alchemy', collection: 'Love' },

  // --- 2. Reputation & Rush ---
  { id: '5wQUXFnyqiI', title: '...Ready For It?', collection: 'Reputation & Rush' },
  { id: 'Onh75Wgu8rw', title: 'End Game', collection: 'Reputation & Rush' },
  { id: 'Os0mdp3pX7U', title: 'Don\'t Blame Me', collection: 'Reputation & Rush' },
  { id: 'ulvQpd3di_w', title: 'Delicate', collection: 'Reputation & Rush' },
  { id: '8CEc7v9F7vo', title: 'Dancing with Our Hands Tied', collection: 'Reputation & Rush' },
  { id: 'p66lqFgKx_I', title: 'King of My Heart', collection: 'Reputation & Rush' },
  { id: 'YSk84jfnk50', title: 'Dress', collection: 'Reputation & Rush' },
  { id: '9L4CXuth1uA', title: 'Getaway Car', collection: 'Reputation & Rush' },
  { id: 'D_pYPXgmPCQ', title: 'I Did Something Bad', collection: 'Reputation & Rush' },
  { id: 'i1JrNPUnEIo', title: 'Cruel Summer', collection: 'Reputation & Rush' },
  { id: 'wXpz9vmWEC4', title: 'The Way I Loved You', collection: 'Reputation & Rush' },
  { id: '9-6YALO0LAs', title: 'Slut!', collection: 'Reputation & Rush' },
  { id: 'U9qaJLzsfJg', title: 'I Can Do It with a Broken Heart', collection: 'Reputation & Rush' },
  { id: '751hV_AVPBA', title: 'Who\'s Afraid of Little Old Me?', collection: 'Reputation & Rush' },
  { id: 'V8Z3CMia6ho', title: 'Guilty as Sin?', collection: 'Reputation & Rush' },
  { id: 'Ztbree2Vi5I', title: 'But Daddy I Love Him', collection: 'Reputation & Rush' },

  // --- 3. Heartbreak & Stories ---
  { id: 'dlBW3Jxv0v4', title: 'All Too Well (10 Minute Version)', collection: 'Heartbreak & Stories' },
  { id: 'W6NUbp38ESM', title: 'Peter', collection: 'Heartbreak & Stories' },
  { id: 'MOxFZwlYnLo', title: 'Champagne Problems', collection: 'Heartbreak & Stories' },
  { id: '6Gmp_B1g0QU', title: 'My Tears Ricochet', collection: 'Heartbreak & Stories' },
  { id: 'EkJ9cPDKMh8', title: 'New Year\'s Day', collection: 'Heartbreak & Stories' },
  { id: 'BjwmAhuY3dA', title: 'loml', collection: 'Heartbreak & Stories' },
  { id: 'dfFHaKjyyWs', title: 'exile', collection: 'Heartbreak & Stories' },
  { id: 'a6l0WrwrP8Y', title: 'So Long, London', collection: 'Heartbreak & Stories' },
  { id: 'YSICoh8-SwY', title: 'The Black Dog', collection: 'Heartbreak & Stories' },
  { id: '5rJ23y5lp6c', title: 'How Did It End?', collection: 'Heartbreak & Stories' },
  { id: 'bLVmTvi_g7Q', title: 'Down Bad', collection: 'Heartbreak & Stories' },
];

let currentQueue = [...playlist];
let currentIndex = 0;
let selectedCollection = null;
let searchQuery = '';
let player;
let progressInterval;
let youtubeApiReady = false;
let youtubeApiFailed = false;
let playerRequested = false;

const titleEl = document.getElementById('current-title');
const iconPlay = document.getElementById('icon-play');
const iconPause = document.getElementById('icon-pause');
const timeCurrent = document.getElementById('time-current');
const timeTotal = document.getElementById('time-total');
const progressFill = document.getElementById('progress-fill');
const clockEl = document.getElementById('clock');

const playPauseBtn = document.getElementById('playPauseBtn');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const songListEl = document.getElementById('song-list');
const trackCountEl = document.getElementById('track-count');
const collectionTabsEl = document.getElementById('collection-tabs');
const searchToggle = document.getElementById('search-toggle');
const songSearch = document.getElementById('song-search');
const songSearchInput = document.getElementById('song-search-input');
const youtubePlayerSection = document.getElementById('youtube-player-section');
const youtubePlayerViewport = document.getElementById('youtube-player-viewport');

function renderCollectionTabs() {
  const collections = [...new Set(playlist.map((song) => song.collection).filter(Boolean))];
  collectionTabsEl.replaceChildren();

  [[null, 'All songs'], ...collections.map((collection) => [collection, collection])].forEach(([collection, label]) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'collection-tab';
    tab.dataset.collection = collection;
    tab.textContent = label;
    tab.setAttribute('aria-pressed', String(selectedCollection === collection));
    tab.classList.toggle('active', selectedCollection === collection);
    tab.addEventListener('click', () => {
      selectedCollection = collection;
      renderCollectionTabs();
      renderSongList();
    });
    collectionTabsEl.append(tab);
  });
}

function renderSongList() {
  const query = searchQuery.trim().toLowerCase();
  const visibleSongs = playlist.filter((song) => {
    const matchesCollection = selectedCollection === null || song.collection === selectedCollection;
    const matchesSearch = !query || `${song.title} ${song.collection}`.toLowerCase().includes(query);
    return matchesCollection && matchesSearch;
  });

  trackCountEl.textContent = `${visibleSongs.length} ${visibleSongs.length === 1 ? 'song' : 'songs'}`;
  songListEl.replaceChildren();

  if (!visibleSongs.length) {
    const emptyMessage = document.createElement('p');
    emptyMessage.className = 'empty-library';
    emptyMessage.textContent = searchQuery ? 'No songs match your search.' : 'No songs in this collection yet.';
    songListEl.append(emptyMessage);
    return;
  }

  visibleSongs.forEach((song) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'song-row';
    button.setAttribute('aria-current', currentQueue[currentIndex] === song ? 'true' : 'false');
    button.innerHTML = '<span class="song-row-play" aria-hidden="true">▶</span><span class="song-row-title"></span><span class="song-row-collection"></span>';
    button.querySelector('.song-row-title').textContent = song.title;
    button.querySelector('.song-row-collection').textContent = song.collection;
    button.addEventListener('click', () => playSong(song, visibleSongs));
    songListEl.append(button);
  });
}

function closeSongSearch() {
  if (songSearch.hidden) return;

  searchToggle.setAttribute('aria-expanded', 'false');
  searchToggle.setAttribute('aria-label', 'Search songs');
  songSearch.hidden = true;
  songSearchInput.value = '';
  searchQuery = '';
  renderSongList();
}

searchToggle.addEventListener('click', () => {
  if (searchToggle.getAttribute('aria-expanded') === 'true') {
    closeSongSearch();
    return;
  }

  searchToggle.setAttribute('aria-expanded', 'true');
  searchToggle.setAttribute('aria-label', 'Close song search');
  songSearch.hidden = false;
  songSearchInput.focus();
});

document.addEventListener('click', (event) => {
  if (event.target instanceof Element && !event.target.closest('.library')) {
    closeSongSearch();
  }
});

songSearchInput.addEventListener('input', () => {
  searchQuery = songSearchInput.value;
  renderSongList();
});

songSearchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeSongSearch();
    searchToggle.focus();
  }
});

function playSong(song, queue = playlist) {
  currentQueue = [...queue];
  currentIndex = currentQueue.indexOf(song);
  if (currentIndex < 0) currentIndex = 0;
  loadNewTrack();
  closeSongSearch();
}

function playPauseToggle() {
  if (!player || !player.getPlayerState) {
    loadNewTrack();
    return;
  }
  const state = player.getPlayerState();
  if (state === YT.PlayerState.PLAYING || state === YT.PlayerState.BUFFERING) {
    player.pauseVideo();
  } else {
    player.playVideo();
  }
}

function prevTrack() {
  currentIndex = (currentIndex - 1 + currentQueue.length) % currentQueue.length;
  loadNewTrack();
}

function nextTrack() {
  currentIndex = (currentIndex + 1) % currentQueue.length;
  loadNewTrack();
}

function loadNewTrack() {
  titleEl.textContent = currentQueue[currentIndex].title;
  updateMediaSessionMetadata();
  progressFill.style.width = '0%';
  timeCurrent.textContent = '0:00';
  timeTotal.textContent = '0:00';
  iconPlay.style.display = 'block';
  iconPause.style.display = 'none';
  youtubePlayerSection.hidden = true;
  youtubePlayerViewport.hidden = false;
  renderSongList();
  if (player && player.loadVideoById) {
    player.loadVideoById(currentQueue[currentIndex].id);
  } else if (youtubeApiFailed) {
    youtubePlayerViewport.hidden = true;
    console.error('The YouTube player could not load.');
  } else {
    playerRequested = true;
    if (youtubeApiReady) createYouTubePlayer();
  }
}

function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

function updateProgressBar() {
  if (!player || !player.getDuration) return;
  const currentTime = player.getCurrentTime();
  const duration = player.getDuration();
  if (duration <= 0) return;

  progressFill.style.width = `${(currentTime / duration) * 100}%`;
  timeCurrent.textContent = formatTime(currentTime);
  timeTotal.textContent = formatTime(duration);
}

renderCollectionTabs();

renderSongList();

const updateModal = document.getElementById('update-modal');
const updateDismiss = document.getElementById('update-dismiss');
const newSongsNotice = document.getElementById('new-songs-notice');
const newSongsNoticeKey = 'madams-picks-new-songs-announcement-v1-seen';
try {
  if (!localStorage.getItem(newSongsNoticeKey)) {
    newSongsNotice.hidden = false;
    localStorage.setItem(newSongsNoticeKey, 'true');
  }
} catch (error) {
  newSongsNotice.hidden = false;
}
updateModal.hidden = false;
updateDismiss.addEventListener('click', () => {
  updateModal.hidden = true;
});

// On touch devices, using both click + touchend causes each press to run twice.
const isTouchDevice = window.matchMedia('(hover: none) and (pointer: coarse)').matches;

if (isTouchDevice) {
  playPauseBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    playPauseToggle();
  }, { passive: false });

  prevBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    prevTrack();
  }, { passive: false });

  nextBtn.addEventListener('touchend', (e) => {
    e.preventDefault();
    nextTrack();
  }, { passive: false });
} else {
  playPauseBtn.addEventListener('click', playPauseToggle);
  prevBtn.addEventListener('click', prevTrack);
  nextBtn.addEventListener('click', nextTrack);
}

// Prevent default touch behaviors for better mobile experience
document.addEventListener('touchmove', function(e) {
  if (e.target.closest('.controls')) {
    e.preventDefault();
  }
}, { passive: false });

// Clock Logic
function updateClock() {
  const now = new Date();
  let hours = now.getHours();
  let minutes = now.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  clockEl.textContent = `${hours}:${minutes} ${ampm}`;
}
setInterval(updateClock, 1000);
updateClock();

// Handle device orientation changes for responsive layout
window.addEventListener('orientationchange', function() {
  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 100);
});

function onYouTubeIframeAPIReady() {
  youtubeApiReady = true;
  if (!playerRequested) return;
  createYouTubePlayer();
}

function createYouTubePlayer() {
  if (player || !youtubeApiReady || youtubeApiFailed) return;

  player = new YT.Player('player', {
    height: '200',
    width: '356',
    playerVars: {
      autoplay: 0,
      controls: 1,
      disablekb: 0,
      fs: 1,
      rel: 0,
      playsinline: 1,
      enablejsapi: 1,
      origin: window.location.origin
    },
    events: {
      onReady: onPlayerReady,
      onStateChange: onPlayerStateChange,
      onError: onPlayerError
    }
  });
}

window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

function onPlayerReady() {
  titleEl.textContent = currentQueue[currentIndex].title;
  updateMediaSessionMetadata();
  player.loadVideoById(currentQueue[currentIndex].id);
  renderSongList();
}

function onPlayerError(event) {
  console.error('YouTube player error code:', event.data);
  youtubePlayerSection.hidden = true;
  youtubePlayerViewport.hidden = true;
  clearInterval(progressInterval);
  setMediaPlaybackState('none');
  iconPlay.style.display = 'block';
  iconPause.style.display = 'none';
  setYouTubeStatus('This video cannot be played here. Choose another song.');
}

function onPlayerStateChange(event) {
  if (event.data === YT.PlayerState.ENDED) {
    nextTrack();
    return;
  }

  if (event.data === YT.PlayerState.PLAYING) {
    youtubePlayerSection.hidden = false;
    youtubePlayerViewport.hidden = false;
    setMediaPlaybackState('playing');
    iconPlay.style.display = 'none';
    iconPause.style.display = 'block';
    clearInterval(progressInterval);
    progressInterval = setInterval(updateProgressBar, 1000);
  } else if (event.data === YT.PlayerState.BUFFERING) {
    youtubePlayerSection.hidden = false;
    youtubePlayerViewport.hidden = false;
  } else if (event.data === YT.PlayerState.PAUSED ||
      event.data === YT.PlayerState.CUED ||
      event.data === YT.PlayerState.UNSTARTED) {
    youtubePlayerSection.hidden = true;
    setMediaPlaybackState('paused');
    iconPlay.style.display = 'block';
    iconPause.style.display = 'none';
    clearInterval(progressInterval);
  }
}

function updateMediaSessionMetadata() {
  if (!('mediaSession' in navigator) || !('MediaMetadata' in window)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: currentQueue[currentIndex].title,
    artist: 'Taylor Swift',
    album: currentQueue[currentIndex].collection
  });
}

function setMediaPlaybackState(state) {
  if ('mediaSession' in navigator) {
    navigator.mediaSession.playbackState = state;
  }
}

function registerMediaSessionAction(action, handler) {
  const mediaSession = navigator.mediaSession;
  if (!mediaSession || typeof mediaSession.setActionHandler !== 'function') return;

  try {
    mediaSession.setActionHandler(action, handler);
  } catch (error) {
    console.warn(`Media session action "${action}" is not supported.`, error);
  }
}

if ('mediaSession' in navigator) {
  registerMediaSessionAction('play', () => {
    if (player && player.playVideo) player.playVideo();
  });
  registerMediaSessionAction('pause', () => {
    if (player && player.pauseVideo) player.pauseVideo();
  });
  registerMediaSessionAction('previoustrack', prevTrack);
  registerMediaSessionAction('nexttrack', nextTrack);
}

const youtubeApiScript = document.createElement('script');
youtubeApiScript.src = 'https://www.youtube.com/iframe_api';
youtubeApiScript.onerror = () => {
  youtubeApiFailed = true;
  if (!playerRequested) return;
  youtubePlayerSection.hidden = true;
  youtubePlayerViewport.hidden = true;
  console.error('The YouTube IFrame API failed to load.');
};
document.head.append(youtubeApiScript);

titleEl.textContent = currentQueue[currentIndex].title;
updateMediaSessionMetadata();