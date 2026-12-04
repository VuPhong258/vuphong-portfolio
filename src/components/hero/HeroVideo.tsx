"use client";

import { useEffect, useRef } from "react";
import styles from "./HeroVideo.module.css";

const SOURCES = [
  { src: "/video/hero-reel.webm", type: "video/webm" },
  { src: "/video/hero-reel.mp4", type: "video/mp4" },
];

type NetworkInformation = { saveData?: boolean };

/**
 * Background reel (four code-drawn scenes, rendered by scripts/render-hero-video.mjs).
 *
 * The poster paints with the page; the video sources are attached only after
 * hydration so they never compete with first paint, and the video fades in
 * once it is actually playing. No video under reduced motion or Save-Data,
 * and it pauses while the hero is off screen or the tab is hidden.
 */
export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
    if (connection?.saveData) return;

    let inView = true;

    const show = () => video.classList.add(styles.playing);
    const hide = () => video.classList.remove(styles.playing);

    const load = () => {
      // Checked on the element itself so a re-run effect (dev Strict Mode)
      // never appends the sources twice.
      if (video.querySelector("source")) return;
      for (const { src, type } of SOURCES) {
        const source = document.createElement("source");
        source.src = src;
        source.type = type;
        video.appendChild(source);
      }
      video.load();
    };

    const play = () => {
      if (reducedMotion.matches || document.hidden || !inView) return;
      load();
      // Autoplay can still be refused (e.g. iOS Low Power Mode): keep the poster.
      video.play().catch(hide);
    };

    const pause = () => video.pause();

    const onVisibility = () => (document.hidden ? pause() : play());
    const onMotionChange = () => {
      if (reducedMotion.matches) {
        pause();
        hide();
      } else {
        play();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) play();
      else pause();
    });

    video.addEventListener("playing", show);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);
    observer.observe(video);
    play();

    return () => {
      pause();
      observer.disconnect();
      video.removeEventListener("playing", show);
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <div className={styles.layer}>
      <video
        ref={videoRef}
        className={styles.video}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
      />
    </div>
  );
}
