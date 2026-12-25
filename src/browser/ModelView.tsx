import { useEffect, useRef, useState } from "react";
import { disposeModel, draw, loadModel, type Model } from "./studio";

/** A live 3D model: loads when it comes near the screen, turns under the mouse, and can be dragged round. */
export default function ModelView({ file, label }: { file: string; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const canvas = ref.current!;
    let model: Model | null = null;
    let wanted = false, frame = 0, last = 0, dragging = false, hovering = false;
    const paint = () => model && draw(model, canvas);

    const spin = (now: number) => {
      frame = 0;
      if (!model || !hovering) return;
      if (!dragging) model.pivot.rotation.y += Math.min(0.05, (now - last) / 1000) * 0.9;
      last = now;
      paint();
      frame = requestAnimationFrame(spin);
    };
    const start = () => {
      if (frame || !hovering || !model) return;
      last = performance.now();
      frame = requestAnimationFrame(spin);
    };
    const enter = () => { hovering = true; start(); };
    const leave = () => { hovering = false; };
    const down = (e: PointerEvent) => { dragging = true; canvas.setPointerCapture(e.pointerId); };
    const up = () => { dragging = false; };
    const move = (e: PointerEvent) => {
      if (!dragging || !model) return;
      model.pivot.rotation.y += e.movementX * 0.012;
      model.pivot.rotation.x = Math.max(-1.2, Math.min(1.2, model.pivot.rotation.x + e.movementY * 0.012));
      paint();
    };
    canvas.addEventListener("pointerenter", enter);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    // far away models are dropped again, so that a long folder does not fill the memory
    const seen = new IntersectionObserver((entries) => {
      wanted = entries[entries.length - 1].isIntersecting; // fast scrolling reports in and out together: the last one counts
      if (!wanted) {
        if (model) disposeModel(model);
        model = null;
        canvas.width = canvas.height = 0; // frees the picture as well
        return;
      }
      if (model) return;
      loadModel(file).then(
        (loaded) => {
          if (!wanted || model) return disposeModel(loaded);
          model = loaded;
          paint();
          setState("ready");
          start();
        },
        (error) => { console.error(file, error); if (wanted) setState("failed"); },
      );
    }, { rootMargin: "500px" });
    seen.observe(canvas);
    const resized = new ResizeObserver(paint);
    resized.observe(canvas);

    return () => {
      wanted = false;
      hovering = false;
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      if (model) disposeModel(model);
      model = null;
      for (const [name, handler] of [["pointerenter", enter], ["pointerleave", leave], ["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up]] as const) {
        canvas.removeEventListener(name, handler as EventListener);
      }
    };
  }, [file]);

  return (
    <div className={`view ${state}`}>
      <canvas ref={ref} role="img" aria-label={label} />
      {state === "failed" && <p>This model could not be loaded</p>}
    </div>
  );
}
