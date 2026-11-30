'use client';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import type { WorkAsset } from '@/lib/works-types';

export function WorkGallery({ assets, title }: { assets: WorkAsset[]; title: string }) {
  const [active, setActive] = useState(0);
  const asset = assets[active];
  if (!asset) return null;
  const move = (offset: number) =>
    setActive((index) => (index + offset + assets.length) % assets.length);
  return (
    <section className="works-gallery" aria-label="Project images and videos">
      <div className="works-gallery-stage">
        {asset.mime === 'image/webp' ? (
          <a
            href={'/work-media/' + asset.id}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={'Open full image: ' + (asset.alt || title)}
          >
            <img
              src={'/work-media/' + asset.id}
              alt={asset.alt || title}
              width={1600}
              height={1000}
              decoding="async"
            />
          </a>
        ) : (
          <video controls playsInline preload="metadata" aria-label={asset.alt || asset.filename}>
            <source src={'/work-media/' + asset.id} type={asset.mime} />
            Your browser does not support this video.{' '}
            <a href={'/work-media/' + asset.id}>Open video</a>
          </video>
        )}
        {assets.length > 1 && (
          <>
            <button
              type="button"
              className="works-gallery-arrow works-gallery-prev"
              onClick={() => move(-1)}
              aria-label="Previous project media"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              className="works-gallery-arrow works-gallery-next"
              onClick={() => move(1)}
              aria-label="Next project media"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}
        {asset.mime === 'image/webp' && (
          <a
            className="works-gallery-expand"
            href={'/work-media/' + asset.id}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open image in a new tab"
          >
            <Maximize2 size={17} />
          </a>
        )}
      </div>
      <div className="works-gallery-meta">
        <span>
          {active + 1} / {assets.length}
        </span>
        {asset.alt && <span>{asset.alt}</span>}
      </div>
      {assets.length > 1 && (
        <div className="works-gallery-dots" role="tablist" aria-label="Choose project media">
          {assets.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`Show media ${index + 1}`}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
