"use client";

import React, { useEffect } from "react";

export default function DmmWidgetSection() {
  useEffect(() => {
    if (document.getElementById("dmm-widget-scripts")) return;

    const script = document.createElement("script");
    script.src = "https://widget-view.dmm.co.jp/js/placement.js";
    script.id = "dmm-widget-scripts";
    script.async = true;

    document.body.appendChild(script);
  }, []);

  return (
    <section className="w-full my-8">
      <h2 className="text-center text-sm text-neutral-500 mb-3">PR / Advertisement</h2>

      <div
        className="rounded-xl bg-site-surface p-4 shadow"
        style={{ minHeight: "200px" }}
      >
        <ins
          className="dmm-widget-placement"
          data-id="81256ef13e0e07cb9ad79f9a0e51ddcb"
          style={{ background: "transparent", width: "100%" }}
        />
      </div>
    </section>
  );
}
