"use client";

import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { publicStorageUrl, PROPERTY_IMAGES_BUCKET } from "@/supabase/storage";

type Img = { id: string; path: string; is_cover: boolean };

export function PropertyGallery({ images }: { images: Img[] }) {
  if (!images.length) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border bg-muted text-sm text-muted-foreground">
        No images
      </div>
    );
  }

  const ordered = [...images].sort((a, b) =>
    a.is_cover === b.is_cover ? 0 : a.is_cover ? -1 : 1,
  );

  return (
    <div className="overflow-hidden rounded-2xl border">
      <Swiper spaceBetween={8} slidesPerView={1}>
        {ordered.map((img) => {
          const url = publicStorageUrl(PROPERTY_IMAGES_BUCKET, img.path);
          return (
            <SwiperSlide key={img.id}>
              <div className="relative aspect-[4/3] bg-muted">
                <Image
                  src={url || "/placeholder.jpg"}
                  alt="Property image"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 60vw"
                />
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}
