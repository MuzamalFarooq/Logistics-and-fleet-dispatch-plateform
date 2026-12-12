"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/shared/Button";

export function SignaturePad({ onChange }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  function getPoint(event) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return { x: 0, y: 0 };
    }
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    const clientX = "touches" in event ? event.touches[0].clientX : event.clientX;
    const clientY = "touches" in event ? event.touches[0].clientY : event.clientY;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function startDraw(event) {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    const point = getPoint(event);
    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
    drawingRef.current = true;
  }

  function moveDraw(event) {
    if (!drawingRef.current) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    const point = getPoint(event);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    if (!hasStroke) {
      setHasStroke(true);
    }
  }

  function endDraw() {
    if (!drawingRef.current) {
      return;
    }
    drawingRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && hasStroke) {
      onChange?.(canvas.toDataURL("image/png"));
    }
  }

  function clearSignature() {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    onChange?.("");
  }

  return (
    <div className="rider-signature">
      <div className="rider-signature__header">
        <span>Recipient signature</span>
        <Button
          disabled={!hasStroke}
          onClick={clearSignature}
          size="default"
          type="button"
          variant="quiet"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Clear</span>
        </Button>
      </div>
      <canvas
        ref={canvasRef}
        aria-label="Recipient signature pad"
        className="rider-signature__canvas"
        height={160}
        onMouseDown={startDraw}
        onMouseLeave={endDraw}
        onMouseMove={moveDraw}
        onMouseUp={endDraw}
        onTouchEnd={endDraw}
        onTouchMove={(e) => {
          e.preventDefault();
          moveDraw(e);
        }}
        onTouchStart={(e) => {
          e.preventDefault();
          startDraw(e);
        }}
        width={480}
      />
      <p className="admin-subtext">
        Sign inside the box with finger, stylus, or mouse before saving proof.
      </p>
    </div>
  );
}
