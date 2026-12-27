const get = (id) => document.getElementById(id);
const pages = document.querySelectorAll(".page");
const backButton = get("back");
const nextButton = get("next");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let pageIndex = 0;

function showPage(index) {
  pageIndex = index;

  pages.forEach((page, i) => {
    page.hidden = i !== index;
  });

  backButton.disabled = index === 0;
  nextButton.textContent = index === pages.length - 1 ? "Start again" : "Next →";
  get("count").textContent = (index + 1) + " / " + pages.length;

  window.scrollTo(0, 0);

  const heading = pages[index].querySelector("h1, h2");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

backButton.addEventListener("click", () => {
  showPage(pageIndex - 1);
});

nextButton.addEventListener("click", () => {
  if (pageIndex === pages.length - 1) {
    resetLesson();
    showPage(0);
    return;
  }

  if (pages[pageIndex].id === "intro") {
    finishShirt();
  }

  showPage(pageIndex + 1);
});

const shirtPicture = get("shirtPicture");
const waitButton = get("wait");
const wetAgainButton = get("wetAgain");

// The drying GIF has 43 frames at 20 frames per second.
const dryingDuration = 2150;
let shirtTimer;
let shirtPlayCount = 0;

function stopShirt() {
  clearTimeout(shirtTimer);
  shirtPicture.onload = null;
  shirtPicture.onerror = null;
}

function finishShirt() {
  stopShirt();
  shirtPicture.src = "assets/shirt-dry.png";
  shirtPicture.alt = "A dry shirt hanging on the line.";
  get("introAnswer").hidden = false;
  get("firstNote").textContent = "The shirt is dry.";
  waitButton.hidden = true;
  wetAgainButton.hidden = false;
}

function resetShirt() {
  stopShirt();
  shirtPicture.src = "assets/shirt-wet.png";
  shirtPicture.alt = "A wet shirt hanging on a line.";
  get("introAnswer").hidden = true;
  get("firstNote").textContent = "";
  waitButton.hidden = false;
  waitButton.disabled = false;
  wetAgainButton.hidden = true;
}

waitButton.addEventListener("click", () => {
  if (reducedMotion) {
    finishShirt();
    return;
  }

  waitButton.disabled = true;
  get("firstNote").textContent = "Water is leaving the shirt…";
  shirtPicture.alt = "Water vapour leaves the wet shirt as it dries.";

  shirtPicture.onload = () => {
    shirtTimer = setTimeout(finishShirt, dryingDuration);
  };
  shirtPicture.onerror = finishShirt;

  // Changing the URL starts the GIF from the beginning on every replay.
  shirtPlayCount++;
  shirtPicture.src = "assets/shirt-drying.gif?play=" + shirtPlayCount;
});

wetAgainButton.addEventListener("click", resetShirt);

const temperature = get("temperature");

function showVapour(container, count) {
  container.replaceChildren();

  for (let i = 0; i < count; i++) {
    const arrow = document.createElement("img");
    arrow.src = "assets/water-vapour.png";
    arrow.alt = "";
    container.appendChild(arrow);
  }
}

function updateTemperature() {
  const value = Number(temperature.value);

  get("tempValue").value = value + "°C";
  const label = get("warmTemperature");
  label.src = "assets/temperature-text/temperature-" + value + ".png";
  label.alt = value + "°C";

  // The arrows illustrate the change in evaporation, not its actual rate.
  showVapour(get("warmVapour"), 1 + Math.round(value / 10));

  get("tempNote").textContent = value === 10
    ? "Both samples are at the same temperature."
    : "More molecules escape from the warmer water.";
}

showVapour(get("coldVapour"), 2);
updateTemperature();
temperature.addEventListener("input", updateTemperature);

function resetLesson() {
  resetShirt();
  temperature.value = 20;
  updateTemperature();
}
