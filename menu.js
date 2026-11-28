/* =========================================================
   K's Grills: menu data (shared by index.html and menu.html)

   To add or edit a dish, change this list only.
   Photo: drop a square .jpg at assets/<slug>.jpg (1200x1200).
   Until it exists, a smoky placeholder with the dish name shows.
   featured: true → shown on the homepage.
   ========================================================= */
(function () {
  const MENU = [
    // Featured (homepage)
    { slug: "barbecue-fish", name: "Barbecue Fish", featured: true,
      desc: "Whole catfish or tilapia, spice-rubbed and charred over open flame, served with pepper sauce.",
      alt: "Whole barbecue fish topped with peppers and onions" },
    { slug: "suya", name: "Suya", featured: true,
      desc: "Thin-sliced beef in yaji spice, grilled over charcoal with onions and tomato.",
      alt: "Beef suya dusted with yaji spice, with sliced onions and tomato" },
    { slug: "platter", name: "Platter", featured: true,
      desc: "A sharing spread straight off the grill: mix and match your favourites on one board.",
      alt: "Sharing platter of grilled meats and sides" },
    { slug: "grilled-chicken-or-wings", name: "Grilled Chicken or Wings", featured: true,
      desc: "Marinated overnight and flame-grilled until the skin crackles.",
      alt: "Flame-grilled chicken with charred, crackling skin" },
    { slug: "isi-ewu", name: "Isi Ewu", featured: true,
      desc: "Spiced goat head in rich palm-oil sauce with utazi and onions, a classic from the East.",
      alt: "Isi ewu in rich palm-oil sauce, served in a stone mortar bowl with red onion rings" },
    { slug: "roasted-plantain", name: "Roasted Plantain", featured: true,
      desc: "Charred boli, the classic smoky side, with groundnut or pepper sauce.",
      alt: "Roasted plantain (boli) topped with chunky pepper sauce" },

    // Full menu extras
    { slug: "peppered-gizzard", name: "Peppered Gizzard",
      desc: "Tender gizzard grilled, then tossed in hot pepper sauce with peppers and onions.",
      alt: "Peppered gizzard tossed with peppers and onions" },
    { slug: "asun", name: "Asun",
      desc: "Smoky grilled goat meat chopped small and tossed in fiery pepper sauce.",
      alt: "Asun: chopped grilled goat meat in pepper sauce" },
    { slug: "peppered-snail", name: "Peppered Snail",
      desc: "Giant snail in a rich, spicy pepper sauce, a proper Nigerian delicacy.",
      alt: "Peppered snail in spicy pepper sauce" },
    { slug: "boli-and-fish", name: "Boli and Fish",
      desc: "Charred roasted plantain served with spicy grilled fish and pepper sauce.",
      alt: "Roasted plantain served with grilled fish and pepper sauce" },
    { slug: "nkwobi", name: "Nkwobi",
      desc: "Spiced cow foot in creamy palm-oil sauce with utazi and onions.",
      alt: "Nkwobi: cow foot in palm-oil sauce with utazi and onions" },
    { slug: "grilled-turkey", name: "Grilled Turkey",
      desc: "Marinated turkey flame-grilled until smoky, juicy and crisp at the edges.",
      alt: "Flame-grilled turkey pieces" },
    { slug: "yam-and-egg-sauce", name: "Yam and Egg Sauce",
      desc: "Soft fried yam with a hearty, peppery egg sauce.",
      alt: "Fried yam with peppery egg sauce" },
    { slug: "chicken-wings-basket", name: "Chicken Wings Basket",
      desc: "A basket of crispy, flame-grilled wings with your choice of dip.",
      alt: "Basket of flame-grilled chicken wings with dip" },
  ];

  const imgSrc = (slug) => `assets/${slug}.jpg`;

  /* Render cards into a <ul>. Used inline during page parse (no layout shift)
     and again by script.js when searching. */
  function buildCards(list, items, { reveal = false } = {}) {
    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const li = document.createElement("li");
      if (reveal) li.className = "reveal";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "menu-card";
      btn.dataset.slug = item.slug;
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-label", `${item.name}: view details`);

      const media = document.createElement("span");
      media.className = "media";
      media.dataset.label = item.name;

      const img = document.createElement("img");
      img.width = 1200;
      img.height = 1200;
      img.loading = "lazy";
      img.decoding = "async";
      img.alt = item.alt || item.name;
      img.addEventListener("error", () => media.classList.add("is-missing"));
      img.src = imgSrc(item.slug);

      const name = document.createElement("span");
      name.className = "menu-name";
      name.textContent = item.name;

      media.append(img);
      btn.append(media, name);
      li.append(btn);
      frag.append(li);
    });
    list.replaceChildren(frag);
  }

  window.KS = { MENU, imgSrc, buildCards };
})();
