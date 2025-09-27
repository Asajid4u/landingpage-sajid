
"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";

import styles from "./landingpage.module.css";
// import HeroCarouselPage from "./HeroCarouselPage";

interface PexelsPhoto {
  id: number;
  src: { landscape: string };
}
export default function LandingPage() {
  const router = useRouter();
  //"Forest", "City", "Beach", "Temple" for optinal.
  const categories = useMemo(() => ["Mountain"], []);
  const [images, setImages] = useState<PexelsPhoto[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  // Ref for interval (TypeScript-safe with initial value)
  const intervalRef = useRef<number | undefined>(undefined);
 // Fetch all images once
    useEffect(() => {
    const fetchImages = async () => {
      try {
        const allImages: PexelsPhoto[] = [];
        for (const category of categories) {
          const res = await fetch(`/api/pexels-wallpapers?category=${category}`);
          const data = await res.json();
          if (data.photos && data.photos.length > 0) {
            allImages.push(...data.photos.slice(0, 4));
          }
        }
        setImages(allImages);
      } catch (err) {
        console.error(err);
      }
    };
    fetchImages();
  }, [categories]);
  // Carousel auto-slide
  useEffect(() => {
    if (!images.length) return;
    // Clear previous interval
    if (intervalRef.current !== undefined) clearInterval(intervalRef.current);

    intervalRef.current = window.setInterval(() => {
      setCurrentIndex((prev) => {
        const next = (prev + 1) % images.length;
        setIsTransitioning(prev + 1 < images.length);
        return next;
      });
    }, 4000);
    return () => {
      if (intervalRef.current !== undefined) clearInterval(intervalRef.current);
    };
  }, [images]);
  // Reset transition after instant jump
  useEffect(() => {
    if (!isTransitioning) {
      const timeout = setTimeout(() => setIsTransitioning(true), 50);
      return () => clearTimeout(timeout);
    }
  }, [isTransitioning]);
  // Fallback image
  const carouselImages =
    images.length > 0 ? images : [{ id: 0, src: { landscape: "" } }];
  return (
    <main className={styles.hero}>
      {/* Carousel */}
      <div
        className={styles.carouselTrack}
        style={{
          transform: `translateX(-${currentIndex * 100}vw)`,
          transition: isTransitioning ? "transform 1s ease-in-out" : "none",
        }}
      >
        {carouselImages.map((img) => (
          <div
            key={img.id}
            
            className={styles.carouselSlide}
            style={{ backgroundImage: `url(${img.src.landscape})` }}
          />
        ))}
      </div>

      {/* Overlay */}
      <div className={styles.carouselOverlay} />

       {/* Hero content  */}

       <div className={styles.heroContent}>
        <h1 className={styles.tagh1}>Community of <span className={styles.tagspan}>Travellers</span></h1>
        <p>Create Stories | Connect Peoples <br />
          Travel Safer | Fulfill Dreams</p>
          <button className={styles.btnExplore} onClick={() => router.push("../Expolore")}>Explore With Travio</button>
        </div>

      {/* Dots */}  
          <div className={styles.dotsWrapper}>
  {[0, 1, 2, 3].map((i) => (
    <button
      key={i}
      onClick={() => setCurrentIndex(i)}
      className={`${styles.dot} ${i === currentIndex ? styles.activeDot : ""}`}
    />
  ))}
</div>
    </main>
  );
}
