const list = document.querySelector("#list");
const status = document.querySelector("#status");
const count = document.querySelector("#count");
const reload = document.querySelector("#reload");
const onlyImportant = document.querySelector("#only-important");
let announcements = [];

function makeCard(item) {
  const card = document.createElement("article");
  card.className = "item";
  const meta = document.createElement("div");
  meta.className = "meta";
  const badge = document.createElement("span");
  badge.className = "pill";
  badge.textContent = item.category;
  const date = document.createElement("time");
  date.dateTime = item.date;
  date.textContent = item.date;
  const title = document.createElement("h3");
  title.textContent = item.title;
  const desc = document.createElement("p");
  desc.textContent = item.description;
  meta.append(badge, date);
  card.append(meta, title, desc);
  return card;
}
function renderAnnouncements() {
  const visible = onlyImportant.checked
    ? announcements.filter((item) => item.category === "Важно")
    : announcements;
  list.replaceChildren(...visible.map(makeCard));
  count.textContent = announcements.length;
  if (announcements.length === 0) {
    status.textContent = "Объявлений пока нет.";
  } else if (visible.length === 0) {
    status.textContent = "Важных объявлений нет.";
  } else {
    status.textContent = `Показано ${visible.length} из ${announcements.length} объявлений.`;
  }
}

async function loadAnnouncements() {
  status.textContent = "Загрузка объявлений…";
  status.classList.remove("error");
  reload.disabled = true;
  onlyImportant.disabled = true;
  count.textContent = "—";
  list.replaceChildren();
  try {
    const response = await fetch("/api/announcements", { method: "GET" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const { items } = await response.json();
    if (!Array.isArray(items)) throw new Error("Список объявлений отсутствует в ответе");
    announcements = items;
    renderAnnouncements();
    onlyImportant.disabled = false;
  } catch {
    announcements = [];
    status.textContent = "Не удалось загрузить объявления. Проверьте подключение и повторите попытку.";
    status.classList.add("error");
  } finally {
    reload.disabled = false;
  }
}

reload.addEventListener("click", loadAnnouncements);
onlyImportant.addEventListener("change", renderAnnouncements);
loadAnnouncements();
