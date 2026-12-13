'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './SpotImageGallery.module.css';

type SpotImageGalleryProps = {
  spotName: string;
  images: { src: string }[];
};

export default function SpotImageGallery({ spotName, images }: SpotImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (images.length === 0) return null;

  const displayedImages = [images[activeIndex]];

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + images.length) % images.length);
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % images.length);
  }

  return (
    <section className={styles.gallery} aria-labelledby="spot-photos-title">
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>Photos</p>
          <h2 id="spot-photos-title">Study spot images</h2>
        </div>
        <div className={styles.controls}>
          <button type="button" onClick={showPrevious} aria-label="Show previous photo">
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <span aria-live="polite">{activeIndex + 1} / {images.length}</span>
          <button type="button" onClick={showNext} aria-label="Show next photo">
            <ChevronRight aria-hidden="true" size={20} />
          </button>
        </div>
      </header>
      <div className={styles.carousel}>
        {displayedImages.map((image) => (
          // eslint-disable-next-line @next/next/no-img-element -- image bytes are served by the spot image route
          <img
            key={activeIndex}
            className={styles.image}
            src={image.src}
            alt={`${spotName} photo ${activeIndex + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
