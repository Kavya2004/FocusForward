let lastKey = Date.now();

export function trackTyping() {
  window.addEventListener("keydown", () => {
    lastKey = Date.now();
  });
}

export function idleTime() {
  return (Date.now() - lastKey) / 5000;
}
