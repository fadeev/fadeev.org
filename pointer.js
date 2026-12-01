/*
 * The iPad-style pointer, shared by the shelf and the CV, with pointer.css.
 * It follows the mouse exactly, appearing once it moves and fading when it
 * leaves the window. It starts once there's a mouse or trackpad, when the
 * page loads or when one is plugged in.
 *
 * startPointer(shape) starts it. For whatever is under the mouse, shape says
 * what the pointer becomes there: { snap: element } to snap to a link,
 * { label: "Play", over: element } to stretch into a pill that says what a
 * click will do, or nothing for the plain circle. It's handed the element
 * under the mouse and { x, y, target }, target being what the pointer was
 * last on. startPointer returns update, for when something changes under a
 * mouse that hasn't moved.
 */
function startPointer(shape) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let update = () => {};

  function start() {
    const pointer = document.createElement("div");
    pointer.className = "pointer";
    document.body.append(pointer);
    document.documentElement.classList.add("pointing");

    // how wide each label is, for the pill to fit it
    const measure = document.createElement("canvas").getContext("2d");
    measure.font = '500 13px -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif';
    let mode = "free";
    let target = null;
    let x = 0;
    let y = 0;
    let glide = 0;

    function place() {
      if (mode === "snap") {
        const box = target.getBoundingClientRect();
        // a pill becomes the pointer's own shape; anything else gets a soft
        // box a little bigger than it
        const pill = target.classList.contains("pill");
        pointer.style.setProperty("--w", `${box.width + (pill ? 0 : 16)}px`);
        pointer.style.setProperty("--h", `${box.height + (pill ? 0 : 8)}px`);
        pointer.style.setProperty("--r", pill ? `${box.height / 2}px` : "8px");
        pointer.style.translate = `${box.left + box.width / 2}px ${box.top + box.height / 2}px`;
      } else if (mode === "label") {
        const width = Math.ceil(measure.measureText(pointer.dataset.label).width) + 28;
        pointer.style.setProperty("--w", `${width}px`);
        pointer.style.setProperty("--h", "32px");
        pointer.style.setProperty("--r", "16px");
        pointer.style.translate = `${x}px ${y}px`;
      } else {
        pointer.style.setProperty("--w", "24px");
        pointer.style.setProperty("--h", "24px");
        pointer.style.setProperty("--r", "12px");
        // translate, which applies after scale, so pressing shrinks it in place
        pointer.style.translate = `${x}px ${y}px`;
      }
    }

    function aim(next, element) {
      // onto, off or between links, the shape glides there
      if ((next === "snap" || mode === "snap") && (next !== mode || element !== target)) {
        pointer.classList.add("gliding");
        clearTimeout(glide);
        glide = setTimeout(() => pointer.classList.remove("gliding"), 180);
      }
      if (next !== "label") delete pointer.dataset.label;
      mode = next;
      target = element;
      pointer.classList.toggle("snapped", next === "snap");
      pointer.classList.toggle("labelled", next === "label");
    }

    // what the pointer is over decides its shape
    update = (under = document.elementFromPoint(x, y)) => {
      const next = shape(under, { x, y, target }) ?? {};
      if (next.snap) aim("snap", next.snap);
      else if (next.label) {
        pointer.dataset.label = next.label;
        aim("label", next.over);
      } else aim("free", null);
      place();
    };

    addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || !fine.matches) return;
      x = event.clientX;
      y = event.clientY;
      update(event.target instanceof Element ? event.target : null);
      pointer.classList.add("shown");
    });

    // a click or a scroll can change what's under a pointer that hasn't
    // moved; the shape follows straight away rather than on the next move
    addEventListener("click", () => requestAnimationFrame(() => update()));
    addEventListener("scroll", () => update(), { passive: true });

    document.documentElement.addEventListener("pointerleave", () => pointer.classList.remove("shown"));
    addEventListener("pointerdown", () => pointer.classList.add("pressed"));
    addEventListener("pointerup", () => pointer.classList.remove("pressed"));

    // and when the mouse goes, the pointer goes with it
    fine.addEventListener("change", () => {
      if (!fine.matches) pointer.classList.remove("shown");
    });
  }

  if (fine.matches) start();
  else fine.addEventListener("change", start, { once: true });
  return (under) => update(under);
}
