document.addEventListener("DOMContentLoaded", () => {
  try {
    const params = new URLSearchParams(window.location.search);
    const client = new StreamerbotClient({
      host: params.get("host") || "127.0.0.1",
      port: parseInt(params.get("port") || 8080, 10),
      endpoint: params.get("endpoint") || "/",
      password: params.get("password") || "",
      autoReconnect: true,
      immediate: true,
      onConnect: () => {
        console.log("Streamer.bot verbunden!");
      },
      onDisconnect: () => {
        console.warn("Streamer.bot getrennt - versuche Reconnect...");
      },
      onError: () => {
        console.error("Streamer.bot Verbindungsfehler!");
      },
    });

    let autoplay = true;
    let muted = false;
    let controls = true;
    let loop = false;

    if (params.has("autoplay")) {
      const v = (params.get("autoplay") || "").toLocaleLowerCase();
      autoplay = v === "true" || v === "1";
    }

    if (params.has("muted")) {
      const v = (params.get("muted") || "").toLocaleLowerCase();
      muted = v === "true" || v === "1";
    }

    if (params.get("controls")) {
      const v = (params.get("controls") || "").toLocaleLowerCase();
      controls = v === "true" || v === "1";
    }

    if (params.has("loop")) {
      const v = (params.get("loop") || "").toLocaleLowerCase();
      loop = v === "true" || v === "1";
    }

    const html = document.documentElement;
    const body = document.body;

    const fontFamilyVar = "--font-family-var";
    const robotoBold = getComputedStyle(html)
      .getPropertyValue(fontFamilyVar)
      .trim();

    const copy = "copy";
    const dragstart = "dragstart";
    const keydown = "keydown";
    const select = "select";

    const none = "none";
    const def = "default";

    (function bodyToken() {
      const eventArray = [copy, dragstart, keydown, select];

      eventArray.forEach((event) => {
        if (!event) return;

        body.addEventListener(event, (e) => e.preventDefault());
      });

      if (robotoBold) {
        Object.assign(body.style, {
          fontFamily: robotoBold,
          webkitUserSelect: none,
          userSelect: none,
          cursor: def,
        });
      }
    })();

    const scriptEl = "script";
    const src = "src";
    const youtubeApiUrl = "https://www.youtube.com/iframe_api";

    const youtubePlayerDiv =
      document.getElementById("youtubePlayerContainerId") ||
      document.querySelector("#youtubePlayerContainerId");

    const youtubePlayer =
      document.getElementById("youtubePlayerId") ||
      document.querySelector("#youtubePlayerId");

    const script = document.createElement(scriptEl);
    script.setAttribute(src, youtubeApiUrl);
    const firstScriptTag = document.getElementsByTagName(scriptEl)[0];
    firstScriptTag.parentNode.insertBefore(script, firstScriptTag);

    let player = null;

    window.onYouTubeIframeAPIReady = function () {
      console.log("YouTube IFrame API bereit!");

      const playerVars = {
        playsinline: 1,
        rel: 0,
        showsearch: 0,
        iv_load_policy: 3,
        modestbranding: 1,
        vq: "hd1080",
        controls: controls ? 1 : 0,
        autoplay: 1,
        mute: muted ? 1 : 0,
        loop: loop ? 1 : 0,
        playlist: loop ? "B7b6EkTNOPA" : undefined,
        enablejsapi: 1,
        origin: window.location.origin,
        fs: 0,
        disablekb: 1,
      };

      console.log("Player-Konfiguration:", {
        videoId: "B7b6EkTNOPA",
        autoplay,
        muted,
        controls,
        loop,
      });

      player = new YT.Player("youtubePlayerId", {
        width: "1920",
        height: "1080",
        videoId: "B7b6EkTNOPA",
        playerVars: playerVars,
        events: {
          onReady: onPlayerReady,
          onStateChange: onPlayerStateChange,
          onError: onPlayerError,
        },
      });
    };

    function onPlayerReady(event) {
      console.log("✅ YouTube Player ist bereit!");

      if (muted) {
        player.mute();
        console.log("🔇 Player ist gemuted");
      } else {
        player.unMute();
        player.setVolume(100);
        console.log("🔊 Player hat Ton (100%)");
      }

      setTimeout(() => {
        event.target.playVideo();
        console.log("▶️ Video wird gestartet...");
      }, 100);
    }

    function onPlayerStateChange(event) {
      const YTState =
        window.YT && window.YT.PlayerState ? window.YT.PlayerState : null;
      if (!YTState || !player) return;

      const stateNames = {
        [-1]: "UNSTARTED",
        [0]: "ENDED",
        [1]: "PLAYING",
        [2]: "PAUSED",
        [3]: "BUFFERING",
        [5]: "CUED",
      };

      console.log(`📺 Player Status: ${stateNames[event.data] || event.data}`);

      if (event.data === YTState.PLAYING) {
        const currentTime = player.getCurrentTime();
        const totalDuration = player.getDuration();

        const currentSeconds = Math.floor(currentTime);
        const totalSeconds = Math.floor(totalDuration);

        const currentMs = Math.round(currentTime * 1000);
        const totalMs = Math.round(totalDuration * 1000);

        const currentMinutes = Math.floor(currentTime / 60);
        const totalMinutes = Math.floor(totalDuration / 60);

        console.log(`⏱️ Millisekunden: ${currentMs}ms / ${totalMs}ms`);
        console.log(`⏱️ Sekunden: ${currentSeconds}s / ${totalSeconds}s`);
        console.log(`⏱️ Minuten: ${currentMinutes}min / ${totalMinutes}min`);
      } else if (event.data === YTState.ENDED) {
        console.log("🏁 Video ist zu Ende!");

        if (loop) {
          setTimeout(() => {
            player.seekTo(0, true);
            player.playVideo();
            console.log("🔄 Video loop - neu gestartet");
          }, 100);
        }
      }
    }

    function onPlayerError(event) {
      console.error("❌ YouTube Player Fehler:", event.data);
      const errorCodes = {
        2: "Ungültige Video-ID",
        5: "HTML5 Player Fehler",
        100: "Video nicht gefunden",
        101: "Video nicht einbettbar (Eigentümer-Einstellung)",
        150: "Video nicht einbettbar (Eigentümer-Einstellung)",
      };
      console.error(
        `Fehlercode ${event.data}: ${errorCodes[event.data] || "Unbekannter Fehler"}`,
      );
    }

    (function elementToken() {
      const elementArray = [youtubePlayerDiv, youtubePlayer];
      const eventArray = [copy, dragstart, keydown, select];

      elementArray.forEach((element) => {
        if (!element) return;

        eventArray.forEach((event) => {
          if (!event) return;

          element.addEventListener(event, (e) => e.preventDefault());
        });
      });

      elementArray.filter(Boolean).forEach((element) => {
        if (!element) return;

        if (robotoBold) {
          Object.assign(element.style, {
            fontFamily: robotoBold,
            webkitUserSelect: none,
            userSelect: none,
            cursor: def,
          });
        }
      });

      if (youtubePlayerDiv && youtubePlayer) {
        const borderRadiusNumber = 25;

        youtubePlayer.style.borderRadius = `${borderRadiusNumber}px`;
      }
    })();
  } catch (error) {
    console.error("Haupt-Fehler:", error);
  }
});
