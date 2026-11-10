import React, { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface SampleMovieViewerProps {
  bucket: string;          // ä¾E "dmm-images2"
  floor: string;  
  contentId: string;       // ä¾E "deas009"
}

export default function SampleMovieViewer({
  bucket,
  floor,
  contentId,
}: SampleMovieViewerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [currentSrc, setCurrentSrc] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideoUrl = () => {
      if (!bucket || !contentId) return;

      const filePath = `${floor}/${contentId}/${contentId}_01.mp4`;

      // getPublicUrl ã¯å?æ??ã§ { data: { publicUrl: string } } ã??è¿?ã?
      const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(filePath);

      if (urlData?.publicUrl) {
        setCurrentSrc(urlData.publicUrl);
      } else {
        console.error("Supabase å?¬é??URLå?å¾?å¤±æ?E", filePath);
      }
    };

    fetchVideoUrl();
  }, [bucket, contentId, floor]);

  if (!currentSrc) return <div>å??ç?»èª­ã¿è¾¼ã¿ä¸­...</div>;

  return (
    <div className="mt-6 text-center">
      <video
        ref={videoRef}
        controls
        width={560}
        height={360}
        className="mx-auto rounded shadow"
        src={currentSrc}
        autoPlay
        muted
        playsInline
      >
        ã?ä½¿ãEEã??ã?©ã?¦ã?¶ã¯ video ã?¿ã?°ã??ã?µã?ãEã??ã?ã¦ãE¾ã?ã??ã?E
      </video>
    </div>
  );
}
