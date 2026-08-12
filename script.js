let player = null;
let isApiReady = false;
let pendingVideoId = null;

const stageArea = document.querySelector(".stage-area");
const stage = document.getElementById("stage");
const stageLogoBanner = document.getElementById("stageLogoBanner");
const ticketButton = document.getElementById("ticketButton");
const startButton = document.getElementById("startButton");
const resetButton = document.getElementById("resetButton");
const nfcMessage = document.getElementById("nfcMessage");
const stageStatus = document.getElementById("stageStatus");
const nowPlaying = document.getElementById("nowPlaying");
const songs = document.querySelectorAll(".song");
const playerWrapper = document.getElementById("playerWrapper");

const nowPlayingBar = document.getElementById("nowPlayingBar");
const playPauseBtn = document.getElementById("playPauseBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const cheerBtn = document.getElementById("cheerBtn");
const cheerLayer = document.getElementById("cheerLayer");

// YOUTUBE API DYNAMIC LOAD
const tag = document.createElement('script');
tag.src = "https://www.youtube.com/iframe_api";
const firstScriptTag = document.getElementsByTagName('script')[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

window.onYouTubeIframeAPIReady = function() {
    isApiReady = true;
    if (pendingVideoId) {
        initPlayer(pendingVideoId);
        pendingVideoId = null;
    }
};

function initPlayer(videoId) {
    player = new YT.Player('youtubePlayer', {
        height: '100%',
        width: '100%',
        videoId: videoId,
        playerVars: {
            'autoplay': 1,
            'rel': 0,
            'playsinline': 1
        },
        events: {
            'onStateChange': onPlayerStateChange
        }
    });
}

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        setPlaybackUI(true);
    } else if (event.data === YT.PlayerState.PAUSED) {
        setPlaybackUI(false);
    } else if (event.data === YT.PlayerState.ENDED) {
        setPlaybackUI(false);
        playNextSong();
    }
}

// UI 및 무대 조명 제어 함수
function setPlaybackUI(isPlaying) {
    if (isPlaying) {
        if (nowPlayingBar) nowPlayingBar.classList.add("is-playing");
        if (stage) stage.classList.add("is-playing");
        if (stageArea) stageArea.classList.add("is-playing"); // 카드 전체 조명 ON
        if (playPauseBtn) playPauseBtn.innerText = "❚❚";
        if (startButton) startButton.innerText = "⏸ PAUSE SHOW";
        if (stageStatus) stageStatus.innerText = "STAGE ON";
    } else {
        if (nowPlayingBar) nowPlayingBar.classList.remove("is-playing");
        if (stage) stage.classList.remove("is-playing");
        if (stageArea) stageArea.classList.remove("is-playing"); // 카드 전체 조명 OFF
        if (playPauseBtn) playPauseBtn.innerText = "▶";
        if (startButton) startButton.innerText = "▶ RESUME SHOW";
        if (stageStatus && stageStatus.innerText === "STAGE ON") {
            stageStatus.innerText = "STAGE PAUSED";
        }
    }
}

function playNextSong() {
    const currentActive = document.querySelector(".song.active");
    if (!currentActive) return;

    let nextSong = currentActive.nextElementSibling;
    if (!nextSong || !nextSong.classList.contains("song")) {
        nextSong = songs[0];
    }

    if (nextSong) playSongByElement(nextSong);
}

function playPrevSong() {
    const currentActive = document.querySelector(".song.active");
    if (!currentActive) return;

    let prevSong = currentActive.previousElementSibling;
    if (!prevSong || !prevSong.classList.contains("song")) {
        prevSong = songs[songs.length - 1];
    }

    if (prevSong) playSongByElement(prevSong);
}

function playSongByElement(songElement) {
    const songName = songElement.dataset.song;
    const youtubeId = songElement.dataset.youtube;

    songs.forEach(item => item.classList.remove("active"));
    songElement.classList.add("active");

    if (nowPlaying) nowPlaying.innerText = songName;
    if (playerWrapper) playerWrapper.style.display = "block";

    if (youtubeId) {
        if (player && typeof player.loadVideoById === 'function') {
            player.loadVideoById(youtubeId);
        } else if (isApiReady) {
            initPlayer(youtubeId);
        } else {
            pendingVideoId = youtubeId;
        }
    }

    if (stageLogoBanner) stageLogoBanner.style.display = "none";
    if (nfcMessage) nfcMessage.innerText = "🎫 NFC 인증 완료 · 재생 중: " + songName;

    if (ticketButton) {
        ticketButton.innerText = "✓ TICKET CONNECTED";
        ticketButton.style.background = "#FFA4C5";
        ticketButton.style.color = "#24152f";
    }
}

function togglePlayPause() {
    if (!player || typeof player.getPlayerState !== 'function') {
        const activeSong = document.querySelector(".song.active") || songs[0];
        playSongByElement(activeSong);
        return;
    }

    const state = player.getPlayerState();
    if (state === YT.PlayerState.PLAYING) {
        player.pauseVideo();
    } else {
        player.playVideo();
    }
}

function resetShow() {
    setPlaybackUI(false);
    if (stageStatus) stageStatus.innerText = "STAGE READY";
    if (nfcMessage) nfcMessage.innerText = "🎫 NFC 티켓을 연결하여 콘서트를 시작하세요.";

    if (ticketButton) {
        ticketButton.innerText = "◉ TAP TICKET TO START";
        ticketButton.style.background = "#25122f";
        ticketButton.style.color = "#FFFFFF";
    }

    if (startButton) startButton.innerText = "▶ START SHOW";
    if (nowPlaying) nowPlaying.innerText = "Magnetic";

    if (player && typeof player.stopVideo === 'function') {
        player.stopVideo();
    }

    if (playerWrapper) playerWrapper.style.display = "none";
    if (stageLogoBanner) stageLogoBanner.style.display = "flex";

    songs.forEach(song => song.classList.remove("active"));
    if (songs.length > 0) songs[0].classList.add("active");
}

function triggerCheerEffect() {
    if (!cheerLayer) return;

    const sparkles = ["✨", "💖", "🌸", "⭐", "🎉", "💗"];
    for (let i = 0; i < 8; i++) {
        const el = document.createElement("span");
        el.className = "sparkle";
        el.innerText = sparkles[Math.floor(Math.random() * sparkles.length)];
        el.style.left = Math.random() * 80 + 10 + "%";
        el.style.bottom = "10px";
        
        cheerLayer.appendChild(el);

        setTimeout(() => {
            el.remove();
        }, 1200);
    }
}

// Event Listeners
if (ticketButton) ticketButton.addEventListener("click", togglePlayPause);
if (startButton) startButton.addEventListener("click", togglePlayPause);
if (resetButton) resetButton.addEventListener("click", resetShow);

if (playPauseBtn) playPauseBtn.addEventListener("click", togglePlayPause);
if (prevBtn) prevBtn.addEventListener("click", playPrevSong);
if (nextBtn) nextBtn.addEventListener("click", playNextSong);
if (cheerBtn) cheerBtn.addEventListener("click", triggerCheerEffect);

songs.forEach(function(song) {
    song.addEventListener("click", function() {
        playSongByElement(song);
    });
});

// Load Event (NFC URL Parameter Check)
window.addEventListener("load", function() {
    if (nowPlaying) nowPlaying.innerText = "Magnetic";

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("nfc") === "true" || urlParams.get("autostart") === "true") {
        const activeSong = document.querySelector(".song.active") || songs[0];
        playSongByElement(activeSong);
        if (nfcMessage) nfcMessage.innerText = "📡 ARDUINO NFC CONNECTED · ILLIT 1st CONCERT";
    }
});