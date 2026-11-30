'use client';

import { motion, useAnimationFrame } from 'framer-motion';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { proposalPhotos } from '@/lib/data';
import { EASE_OUT } from '@/lib/constants';

const FILM_STRIP = [...proposalPhotos, ...proposalPhotos];
const SPEED = 0.065;
const LERP  = 0.055;

function StarRow() {
  return (
    <div className="flex items-center justify-center gap-5 py-3 pointer-events-none select-none">
      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="text-[#e63946] font-sans text-[10px]"
          style={{ opacity: 0.15 + (i % 3) * 0.07 }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}

export default function ProposalPhotos() {
  const stripRef      = useRef<HTMLDivElement>(null);
  const posRef        = useRef(0);
  const halfRef       = useRef(0);
  const curSpeed      = useRef(0);
  const isDragging    = useRef(false);
  const dragStartX    = useRef(0);
  const dragStartPos  = useRef(0);
  const [grabbing, setGrabbing] = useState(false);

  useEffect(() => {
    // Measure the exact distance from photo 0 to its duplicate (photo N).
    // scrollWidth / 2 undershoots by half a gap; getBoundingClientRect is pixel-perfect.
    const children = stripRef.current?.children;
    if (children && children.length > proposalPhotos.length) {
      const a = (children[0] as HTMLElement).getBoundingClientRect().left;
      const b = (children[proposalPhotos.length] as HTMLElement).getBoundingClientRect().left;
      halfRef.current = b - a;
    }
  }, []);

  useAnimationFrame((_, delta) => {
    if (!isDragging.current) {
      curSpeed.current += (SPEED - curSpeed.current) * LERP;
      posRef.current -= curSpeed.current * delta;
    }
    // Seamless wrap in both directions
    const hw = halfRef.current;
    if (hw > 0) {
      while (posRef.current < -hw) posRef.current += hw;
      while (posRef.current > 0)   posRef.current -= hw;
    }
    if (stripRef.current) {
      stripRef.current.style.transform = `translateX(${posRef.current}px)`;
    }
  });

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    isDragging.current  = true;
    dragStartX.current  = e.clientX;
    dragStartPos.current = posRef.current;
    curSpeed.current    = 0;
    setGrabbing(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging.current) return;
    posRef.current = dragStartPos.current + (e.clientX - dragStartX.current);
  }

  function onPointerUp() {
    isDragging.current = false;
    setGrabbing(false);
  }

  return (
    <section
      className="py-12 relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #fffcf5 0%, #fff0f0 45%, #fffcf5 100%)',
      }}
    >
      {/* Rose dot texture */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(230,57,70,0.055) 1px, transparent 1px)',
          backgroundSize: '22px 22px',
        }}
      />

      <StarRow />

      {/* Header */}
      <div className="text-center my-10 relative z-10 px-6">
        <motion.p
          className="text-[11px] font-bold uppercase tracking-[0.35em] text-[#d4af37] mb-3 font-sans"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          April 20, 2026 · Keukenhof Gardens
        </motion.p>
        <motion.h2
          className="text-4xl md:text-6xl font-serif font-bold text-[#e63946] mb-3"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        >
          The Moment
        </motion.h2>
        <motion.p
          className="text-gray-400 font-sans text-sm italic"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          every frame, forever.
        </motion.p>
      </div>

      {/* Mobile: single-column grid */}
      <div className="md:hidden flex flex-col gap-4 px-4 relative z-10">
        {proposalPhotos.map((photo, i) => (
          <div
            key={i}
            className="relative w-full overflow-hidden rounded-xl"
            style={{
              aspectRatio: photo.orientation === 'landscape' ? '3/2' : '2/3',
              border: '3px solid white',
              boxShadow: '0 6px 20px rgba(230,57,70,0.10), 0 2px 6px rgba(0,0,0,0.07)',
            }}
          >
            <Image
              src={photo.src}
              fill
              className="object-cover"
              alt={`Proposal photo ${i + 1}`}
              sizes="100vw"
              priority={i < 2}
            />
          </div>
        ))}
      </div>

      {/* Desktop: drag-to-scrub rolling film strip */}
      <div
        className="hidden md:block overflow-hidden relative z-10"
        style={{
          height: 'clamp(220px, 50vh, 560px)',
          cursor: grabbing ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <div
          ref={stripRef}
          className="flex items-center h-full"
          style={{ width: 'max-content', gap: '14px', userSelect: 'none' }}
        >
          {FILM_STRIP.map((photo, i) => (
            <div
              key={i}
              className="relative flex-shrink-0 rounded-xl overflow-hidden"
              style={{
                height: '85%',
                aspectRatio: photo.orientation === 'landscape' ? '3/2' : '2/3',
                border: '4px solid white',
                boxShadow: '0 8px 28px rgba(230,57,70,0.12), 0 2px 8px rgba(0,0,0,0.08)',
              }}
              aria-hidden={i >= proposalPhotos.length}
            >
              <Image
                src={photo.src}
                fill
                className="object-cover pointer-events-none"
                alt={i < proposalPhotos.length ? `Proposal photo ${i + 1}` : ''}
                sizes="35vw"
                priority={i < 4}
                draggable={false}
              />
            </div>
          ))}
        </div>
      </div>

      <StarRow />
    </section>
  );
}
