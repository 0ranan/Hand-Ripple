import { App } from "./app";

function initControls(app: App): void {
  const bind = (
    id: string,
    valId: string,
    formatter: (v: number) => string,
    handler: (v: number) => void
  ) => {
    const input = document.getElementById(id) as HTMLInputElement;
    const valSpan = document.getElementById(valId) as HTMLSpanElement;
    if (!input || !valSpan) return;

    input.addEventListener("input", () => {
      const v = parseFloat(input.value);
      valSpan.textContent = formatter(v);
      handler(v);
    });
  };

  bind("ctrl-refraction", "val-refraction", (v) => (v / 100).toFixed(2), (v) => {
    app.updateRenderParams({ refractionStrength: v / 1000 });
  });

  bind("ctrl-damping", "val-damping", (v) => (v / 100).toFixed(2), (v) => {
    app.updateRippleParams({ damping: v / 100 });
  });

  bind("ctrl-radius", "val-radius", (v) => v.toFixed(0), (v) => {
    app.updateRippleParams({ dropRadius: v });
  });

  bind("ctrl-strength", "val-strength", (v) => (v / 100).toFixed(2), (v) => {
    app.updateRippleParams({ dropStrength: v / 100 });
  });
}

async function main(): Promise<void> {
  const container = document.getElementById("canvas-container")!;
  const app = new App(container);

  const statusDot = document.getElementById("status-dot")!;
  const statusText = document.getElementById("status-text")!;

  app.onStatus((text, type) => {
    statusText.textContent = text;
    statusDot.className = `dot ${type}`;
  });

  initControls(app);

  window.addEventListener("resize", () => app.handleResize());

  try {
    await app.init();
  } catch (err) {
    console.error(err);
  }
}

main();
