function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function screen(className, ...children) {
  const section = el("section", `screen ${className}`);
  section.append(...children);
  document.getElementById("app").append(section);
  return section;
}

// 사진이 없으면 빈 상자를 보여 줍니다
function setPhoto(box, src, alt) {
  if (!src) return box.replaceChildren(el("span", "", `${alt} 사진`));
  const img = el("img");
  img.src = src;
  img.alt = alt;
  box.replaceChildren(img);
}

document.title = `${PROFILE.name} | 포트폴리오`;

// 1. 소개
const slogan = el("div", "box slogan");
slogan.append(el("h1", "", `“${PROFILE.slogan}”`));
const education = el("div", "box");
education.append(el("h2", "", "학력"), ...PROFILE.education.map((t) => el("p", "", t)));
const left = el("div", "column");
left.append(slogan, education);

const photo = el("div", "photo");
setPhoto(photo, PROFILE.photo, PROFILE.name);
const who = el("div", "box");
who.append(el("h2", "", PROFILE.name));
if (PROFILE.email) {
  const mail = el("a", "", PROFILE.email);
  mail.href = `mailto:${PROFILE.email}`;
  who.append(mail);
}
const right = el("div", "column");
right.append(photo, who);
screen("two", left, right);

// 2. 관심사
const interests = el("div", "cards");
for (const i of PROFILE.interests) {
  const card = el("div", "box card");
  card.append(el("h3", "", i.title), el("p", "", i.text));
  interests.append(card);
}
screen("three", el("h2", "box heading", "나의 관심사"), interests);

// 3. 활동: 카드를 누르면 해당 화면으로 이동
const links = el("div", "cards");
for (const a of PROFILE.activities) {
  const link = el("a", "box card", a.title);
  link.href = `#${a.id}`;
  links.append(link);
}
screen("three", el("h2", "box heading", "내 활동"), links);

// 4~6. 활동별 목록, 오른쪽에 사진(위)과 설명(아래)
for (const a of PROFILE.activities) {
  const list = el("div", "list");
  const panel = el("div", "panel");
  const buttons = a.items.map((item) => {
    const button = el("button", "", item.title);
    button.type = "button";
    button.addEventListener("click", () => select(item, button));
    return button;
  });
  function select(item, button) {
    for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
    const photos = (item.photos || []).slice(0, 4);
    const grid = el("div", photos.length > 1 ? "grid many" : "grid");
    // 사진을 누르면 원본이 새 창에서 크게 열립니다
    for (const src of photos) {
      const link = el("a");
      link.href = src;
      link.target = "_blank";
      link.rel = "noopener";
      const img = el("img");
      img.src = src;
      img.alt = item.title;
      link.append(img);
      grid.append(link);
    }
    if (!photos.length) grid.append(el("span", "", `${item.title} 사진`));
    panel.replaceChildren(grid, el("p", "", item.text));
  }
  list.append(el("h2", "", a.title), ...buttons);
  screen("two", list, panel).id = a.id;
  if (a.items.length) select(a.items[0], buttons[0]);
}
