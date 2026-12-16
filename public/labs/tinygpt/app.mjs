import { GPT, ByteBPE, softmax } from "./gpt.mjs";
const $ = (id) => document.getElementById(id);
const create = (tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
let model,
  seed = [],
  generated = [],
  probabilities = [],
  timer;
const visible = (id) => {
  const s = model.bpe.decode([id]);
  return /[\u0000-\u0009\u000b-\u001f\u007f\ufffd]/u.test(s)
    ? "0x" + id.toString(16).padStart(2, "0")
    : s.replaceAll(" ", "·").replaceAll("\n", "↵");
};

// Contrast helpers for the attention chips. PAPER is the page behind them and
// INK is the body colour; both are read from the stylesheet's values.
const PAPER = [253, 252, 248];
const COBALT = [37, 54, 246];
const INK = [22, 22, 19];
const channel = (v) => {
  v /= 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};
const luminance = (c) =>
  0.2126 * channel(c[0]) + 0.7152 * channel(c[1]) + 0.0722 * channel(c[2]);
const contrast = (a, b) => {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};
function inkOn(alpha) {
  const painted = COBALT.map((c, i) => c * alpha + PAPER[i] * (1 - alpha));
  return contrast(INK, painted) >= 4.5 ? "" : "#fdfcf8";
}

function refresh() {
  $("heatOut").textContent = Number($("heat").value).toFixed(1);
  if (!model) return;
  const ids = seed.concat(generated);
  const { logits, attention } = model.predict(ids);
  probabilities = softmax(logits, Number($("heat").value));
  const top = probabilities
    .map((p, id) => ({ p, id }))
    .sort((a, b) => b.p - a.p)
    .slice(0, 6);
  $("probabilities").replaceChildren(
    ...top.map(({ p, id }) => {
      const button = create("button", "");
      button.className = "choice";
      const track = create("div", ""),
        bar = create("i", "");
      track.className = "track";
      bar.style.width = p * 100 + "%";
      track.append(bar);
      button.append(
        create("span", visible(id)),
        track,
        create("b", (100 * p).toFixed(2) + "%"),
      );
      button.addEventListener("click", () => {
        stop();
        append(id);
      });
      return button;
    }),
  );
  $("prefix").textContent = $("prompt").value;
  $("tail").textContent = model.bpe.decode(generated);
  const context = [10, ...ids].slice(-model.meta.context);
  $("count").textContent =
    ids.length + " tokens · " + context.length + " positions in view";
  const peak = Math.max(...attention);
  $("tokenInfo").textContent =
    "Latest token · " +
    (attention[attention.length - 1] * 100).toFixed(2) +
    "%";
  $("tokens").replaceChildren(
    ...context.map((id, i) => {
      const chip = create("span", visible(id));
      chip.title = "ID " + id + " · " + (attention[i] * 100).toFixed(2) + "%";
      chip.tabIndex = 0;
      chip.setAttribute("aria-label", chip.textContent + " · " + chip.title);
      const reveal = () => {
        $("tokenInfo").textContent = chip.title;
      };
      chip.onfocus = chip.onpointerenter = chip.onclick = reveal;
      const weight = 0.08 + (0.85 * attention[i]) / peak;
      chip.style.backgroundColor = "rgba(37,54,246," + weight + ")";
      // The chip paints cobalt over the page, so at high attention the tile is
      // dark enough that the near-black body ink falls to about 2.6:1 and the
      // token cannot be read -- exactly the tokens the visualisation is
      // pointing at. Pick the ink from the colour actually painted.
      chip.style.color = inkOn(weight);
      return chip;
    }),
  );
  window.labMotion?.predict(Boolean(timer));
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("generate").textContent = "Generate 24 tokens ↗";
}
function reset() {
  stop();
  if (model) {
    const sizes = [256, 384, model.meta.vocab];
    const counts = sizes.map(
      (size) =>
        new ByteBPE(model.bpe.merges.slice(0, size - 256)).encode(
          $("prompt").value,
        ).length,
    );
    $("compare").replaceChildren(
      ...sizes.map((size, i) => {
        const row = create("div", "");
        row.className = "choice";
        const track = create("div", ""),
          bar = create("i", "");
        track.className = "track";
        bar.style.width = (100 * counts[i]) / Math.max(1, counts[0]) + "%";
        track.append(bar);
        row.append(
          create("span", size + " vocab"),
          track,
          create("b", counts[i] + " tokens"),
        );
        return row;
      }),
    );
  }
  window.labMotion?.compare();
  seed = model ? model.bpe.encode($("prompt").value) : [];
  generated = [];
  refresh();
}
function append(id) {
  generated.push(id);
  refresh();
}
function step() {
  let r = Math.random();
  for (let i = 0; i < probabilities.length; i++) {
    r -= probabilities[i];
    if (r < 0) {
      append(i);
      return;
    }
  }
  append(probabilities.length - 1);
}
$("generate").onclick = () => {
  if (timer) {
    stop();
    return;
  }
  let remaining = 24;
  $("generate").textContent = "Stop ■";
  timer = setInterval(() => {
    step();
    if (--remaining === 0) stop();
  }, 100);
};
$("step").onclick = () => {
  stop();
  step();
};
$("reset").onclick = () => {
  $("prompt").value = "the signal";
  reset();
};
$("prompt").oninput = reset;
$("heat").oninput = refresh;
try {
  const response = await fetch("./model.json");
  if (!response.ok) throw Error("Checkpoint HTTP " + response.status);
  model = new GPT(await response.json());
  const m = model.meta;
  m.losses.forEach((loss, i) => {
    const bar = create("button", "");
    bar.style.height = (loss / Math.max(...m.losses)) * 100 + "%";
    bar.title =
      "Step " + (i + 1) * 100 + " · " + loss.toFixed(4) + " nats/token";
    bar.setAttribute("aria-label", bar.title);
    const show = () => {
      $("reading").textContent = bar.title;
    };
    bar.onclick = bar.onfocus = bar.onpointerenter = show;
    $("loss").append(bar);
    show();
  });
  const metrics = [
    ["Parameters", m.parameters.toLocaleString("en-US")],
    ["Vocabulary", m.vocab],
    ["Context", m.context],
    ["Val bits/byte", m.bpb.toFixed(4)],
  ];
  for (const [label, value] of metrics) {
    const wrap = create("div", "");
    wrap.append(create("dt", label), create("dd", value));
    $("facts").append(wrap);
  }
  reset();
  $("generate").disabled = $("step").disabled = false;
  $("status").textContent = "● Local inference";
} catch (error) {
  $("status").textContent = "Model unavailable · reload over HTTP";
  console.error(error);
}
