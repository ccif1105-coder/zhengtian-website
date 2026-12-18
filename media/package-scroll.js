(() => {
  const inquiry = document.getElementById("geo-media-inquiry");
  if (inquiry && location.protocol === "file:") {
    inquiry.href = "../zhengtian-media/site/index.html#media-inquiry";
  }
  const comparison = document.getElementById("package-comparison");
  const controls = document.querySelector(".package-controls");
  const table = comparison?.querySelector("table");
  if (!controls || !table) return;

  const [previous, next] = controls.querySelectorAll("button");
  const refresh = () => {
    const right = comparison.scrollWidth - comparison.clientWidth;
    controls.hidden = right <= 1;
    previous.setAttribute("aria-disabled", String(comparison.scrollLeft <= 1));
    next.setAttribute("aria-disabled", String(comparison.scrollLeft >= right - 1));
  };

  for (const button of [previous, next]) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      const width = table.tHead.rows[0].cells[1].getBoundingClientRect().width;
      comparison.scrollBy({ left: Number(button.dataset.step) * width });
    });
  }
  comparison.addEventListener("scroll", refresh, { passive: true });
  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(refresh);
    observer.observe(comparison);
    observer.observe(table);
  } else {
    window.addEventListener("resize", refresh, { passive: true });
  }
  refresh();
})();
