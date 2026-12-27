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

  showVapour(get("warmVapour"), 1 + Math.round(value / 10));

  get("tempNote").textContent = value === 10
    ? "Both samples are at the same temperature."
    : "More molecules escape from the warmer water.";
}

showVapour(get("coldVapour"), 2);
updateTemperature();
temperature.addEventListener("input", updateTemperature);

const foldButtons = document.querySelectorAll("[data-fold]");
const clothPicture = get("clothPicture");

const clothStates = [
  { image: "cloth-spread.png", width: 20, height: 20 },
  { image: "cloth-folded-once.png", width: 10, height: 20 },
  { image: "cloth-folded-twice.png", width: 10, height: 10 }
];

function setFold(folds) {
  const cloth = clothStates[folds];
  const area = cloth.width * cloth.height;

  clothPicture.src = "assets/" + cloth.image;
  clothPicture.alt = "Cloth with a top surface of " + area + " square centimetres.";

  foldButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.fold) === folds));
  });

  get("clothNote").textContent = area + " cm² of cloth is exposed on top.";

  if (folds === 0) {
    get("clothNote").textContent += " Four times the folded area!";
  }
}

foldButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setFold(Number(button.dataset.fold));
  });
});

setFold(2);

const fanPicture = get("fanPicture");
const humidity = get("humidity");
const humidityCanvas = get("humidityDots");
const humidityContext = humidityCanvas.getContext("2d");
let fanOn = false;

function drawHumidity(value) {
  const ctx = humidityContext;
  ctx.clearRect(0, 0, humidityCanvas.width, humidityCanvas.height);
  ctx.fillStyle = "#a6d9f1";

  const spots = [];
  for (let y = 35; y <= 200; y += 33) {
    for (let x = 25; x <= 475; x += 30) {
      if (x >= 145 && x <= 350) continue; // shirt
      if (x <= 110 && y > 95) continue; // fan
      spots.push({ x, y });
    }
  }

  const count = Math.round(spots.length * value / 100);
  for (let i = 0; i < count; i++) {
    const spot = spots[Math.floor(i * spots.length / count)];
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, 2.3, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function updateFan() {
  const value = Number(humidity.value);

  get("humidityValue").value = value + "%";
  get("exchangeLabel").hidden = value !== 100;
  drawHumidity(value);

  get("fanOn").setAttribute("aria-pressed", String(fanOn));
  get("fanOff").setAttribute("aria-pressed", String(!fanOn));

  let image = "assets/fan-off.png";
  if (fanOn) {
    image = reducedMotion ? "assets/fan-on.png" : "assets/fan-on.gif";
  }

  if (fanPicture.getAttribute("src") !== image) {
    fanPicture.src = image;
  }

  fanPicture.alt = fanOn
    ? "Moving air carries water vapour away from the wet shirt."
    : "A wet shirt hanging beside a switched-off fan.";

  if (value === 100) {
    get("fanNote").textContent = "At the same temperature, the shirt cannot lose water overall.";
  } else if (value >= 80) {
    get("fanNote").textContent = "The room is already humid, so water leaves the shirt more slowly.";
  } else {
    get("fanNote").textContent = fanOn
      ? "The moist air is being carried away."
      : "Water vapour builds up around the cloth.";
  }
}

get("fanOn").addEventListener("click", () => {
  fanOn = true;
  updateFan();
});

get("fanOff").addEventListener("click", () => {
  fanOn = false;
  updateFan();
});

humidity.addEventListener("input", updateFan);
updateFan();

const handsPicture = get("handsPicture");
const blowButton = get("blow");
const coolAgainButton = get("coolAgain");

const coolingDuration = 2850;
let coolingTimer;
let coolingPlayCount = 0;

function stopCooling() {
  clearTimeout(coolingTimer);
  handsPicture.onload = null;
  handsPicture.onerror = null;
}

function finishCooling() {
  stopCooling();
  handsPicture.src = "assets/hands-dry.png";
  handsPicture.alt = "The wet hand lost extra heat as the water evaporated.";
  get("coolNote").textContent = "Both lost heat to the cooler air. The wet one lost extra heat as the water evaporated.";
  blowButton.hidden = true;
  coolAgainButton.hidden = false;
}

function resetCooling() {
  stopCooling();
  handsPicture.src = "assets/hands-wet.png";
  handsPicture.alt = "Two hands, one dry and one wet.";
  get("coolNote").textContent = "";
  blowButton.hidden = false;
  blowButton.disabled = false;
  coolAgainButton.hidden = true;
}

blowButton.addEventListener("click", () => {
  if (reducedMotion) {
    finishCooling();
    return;
  }

  blowButton.disabled = true;
  get("coolNote").textContent = "Watch what happens to the water droplet.";
  handsPicture.onload = () => {
    coolingTimer = setTimeout(finishCooling, coolingDuration);
  };
  handsPicture.onerror = finishCooling;

  coolingPlayCount++;
  handsPicture.src = "assets/hands-drying.gif?play=" + coolingPlayCount;
});

coolAgainButton.addEventListener("click", resetCooling);

function resetLesson() {
  resetShirt();
  temperature.value = 20;
  updateTemperature();
  setFold(2);
  humidity.value = 50;
  fanOn = false;
  updateFan();
  resetCooling();
}
