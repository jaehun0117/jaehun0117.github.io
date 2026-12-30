function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function fill(id, text) {
  const node = document.getElementById(id);
  node.textContent = text;
  node.hidden = !text;
}

document.title = `${PROFILE.name} | 포트폴리오`;
fill("name", PROFILE.name);
fill("headline", PROFILE.headline);
fill("intro", PROFILE.intro);

const contacts = document.getElementById("contacts");
for (const c of PROFILE.contacts.filter((c) => c.url)) {
  const link = el("a", c.text || c.url);
  link.href = c.url;
  const li = el("li", `${c.label}: `);
  li.append(link);
  contacts.append(li);
}

const sections = document.getElementById("sections");
for (const s of PROFILE.sections.filter((s) => s.items.length)) {
  const section = el("section");
  section.append(el("h2", s.title));
  for (const item of s.items) {
    const article = el("article");
    article.append(el("h3", item.title));
    if (item.period) article.append(el("p", item.period, "period"));
    if (item.detail) article.append(el("p", item.detail));
    section.append(article);
  }
  sections.append(section);
}

document.getElementById("print").addEventListener("click", () => window.print());
