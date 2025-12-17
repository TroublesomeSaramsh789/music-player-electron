import React, { useEffect, useRef, useState } from "react";
import type { Track } from "./global";

interface FolderResult {
  directory: string | null;
  tracks: Track[];
}

const App: React.FC = () => {
  const [directory, setDirectory] = useState<string | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [search, setSearch] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const selectFolder = async () => {
    if (!window.electronAPI) return;

    const result: FolderResult = await window.electronAPI.selectMusicFolder();
    setDirectory(result.directory);
    setTracks(result.tracks);
    setCurrentIndex(result.tracks.length ? 0 : null);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
  };

  const currentTrack = currentIndex !== null ? tracks[currentIndex] : null;

  const play = () => {
    if (!audioRef.current) return;
    audioRef.current.play();
  };

  const pause = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
  };

  const playPauseToggle = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const nextTrack = () => {
    if (tracks.length === 0 || currentIndex === null) return;
    const nextIndex = (currentIndex + 1) % tracks.length;
    setCurrentIndex(nextIndex);
  };

  const previousTrack = () => {
    if (tracks.length === 0 || currentIndex === null) return;
    const prevIndex = (currentIndex - 1 + tracks.length) % tracks.length;
    setCurrentIndex(prevIndex);
  };

  const onSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!audioRef.current) return;
    const value = Number(event.target.value);
    audioRef.current.currentTime = value;
    setCurrentTime(value);
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      nextTrack();
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
    };
  }, [tracks, currentIndex]);

  useEffect(() => {
    // Autoplay when track changes
    if (audioRef.current && currentTrack) {
      audioRef.current.load();
      audioRef.current.play().catch(() => {
        // Autoplay might be blocked; user can press play
      });
    }
  }, [currentTrack]);

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds)) return "0:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Electron Music Player</h1>
        <button className="primary-btn" onClick={selectFolder}>
          Select Music Folder
        </button>
      </header>

      <main className="content">
        <section className="sidebar">
          <h2>Playlist</h2>
          {directory ? (
            <p className="directory">{directory}</p>
          ) : (
            <p className="directory empty">No folder selected</p>
          )}
          <div className="search-container">
          <input type="text" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {tracks.length === 0 ? (
            <p className="empty-state">
              Choose a folder that contains audio files (mp3, wav, flac, ogg,
              m4a).
            </p>
          ) : (
            <ul className="track-list">
              {tracks.filter((track) => track.name.toLowerCase().includes(search.toLowerCase())).map((track, index) => (
                <li
                  key={track.path}
                  className={
                    index === currentIndex ? "track-item active" : "track-item"
                  }
                  onClick={() => setCurrentIndex(index)}
                >
                  <span className="track-index">{index + 1}. </span><span className="track-name">{track.name}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="player-section">
          <div className="now-playing">
            <h2>Now Playing</h2>
            <p className={currentTrack ? "track-title" : "track-title empty"}>
              {currentTrack ? currentTrack.name : "No track selected"}
            </p>
          </div>

          <div className="controls">
            <div className="buttons">
              <button onClick={previousTrack} disabled={!currentTrack}>
                ⏮
              </button>
              <button onClick={playPauseToggle} disabled={!currentTrack}>
                {isPlaying ? "⏸" : "▶️"}
              </button>
              <button onClick={nextTrack} disabled={!currentTrack}>
                ⏭
              </button>
            </div>

            <div className="progress">
              <span className="time">{formatTime(currentTime)}</span>
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={Math.min(currentTime, duration || 0)}
                onChange={onSeek}
                disabled={!currentTrack || !duration}
              />
              <span className="time">{formatTime(duration || 0)}</span>
            </div>
          </div>

          <audio ref={audioRef}>
            {currentTrack && <source src={currentTrack.url} />}
          </audio>
        </section>
      </main>
    </div>
  );
};

export default App;


