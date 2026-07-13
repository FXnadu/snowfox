(function () {
  const WALLPAPER_KEY = "snowfox-wallpaper-enabled";
  const ENGINE_KEY = "snowfox-search-engine";
  const SUGGEST_API = "https://suggestion.baidu.com/su";
  const input = document.getElementById("search-input");
  const suggestionsEl = document.getElementById("search-suggestions");
  const toggle = document.getElementById("wallpaper-toggle");
  const picker = document.getElementById("engine-picker");
  const pickerIcon = document.getElementById("engine-picker-icon");
  const optionsEl = document.getElementById("engine-options");
  const optionButtons = optionsEl ? Array.from(optionsEl.querySelectorAll(".engine-option")) : [];

  const ICONS = {
    baidu: '<img class="engine-icon-img" src="assets/baidu.ico" width="18" height="18" alt="">',
    bing: '<img class="engine-icon-img" src="assets/bing.ico" width="18" height="18" alt="">',
    google: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>',
    yandex: '<svg width="18" height="18" viewBox="0 0 800 800" fill="none" aria-hidden="true"><path fill="#fff" stroke="#ec1c24" stroke-width="36" d="M780.625 400c0 210.212-170.413 380.625-380.625 380.625-210.213 0-380.625-170.413-380.625-380.625C19.375 189.787 189.787 19.375 400 19.375c210.212 0 380.625 170.412 380.625 380.625"/><path fill="#ec1c24" d="M657.5 235L443.437 444.375v260.312c0 4.688-20.312 8.438-43.437 8.75-22.188-.312-43.438-4.062-43.438-8.75V444.375L142.5 235c-3.438-3.438 7.5-19.688 24.375-36.563 16.875-16.875 33.437-27.812 36.562-24.375l196.25 191.563 196.25-191.563c3.438-3.437 19.688 7.5 36.563 24.375 16.875 16.875 28.125 33.125 25 36.563"/></svg>'
  };

  const ENGINES = {
    baidu: { name: "百度", url: "https://www.baidu.com/s?wd=" },
    bing: { name: "必应", url: "https://www.bing.com/search?q=" },
    google: { name: "Google", url: "https://www.google.com/search?q=" },
    yandex: { name: "Yandex", url: "https://yandex.com/search/?text=" }
  };

  let currentEngine = "bing";
  const DEFAULT_ENGINE = "bing";

  // ===== 搜索引擎切换 =====
  function getStoredEngine() {
    try {
      const stored = localStorage.getItem(ENGINE_KEY);
      if (stored && ENGINES[stored]) return stored;
    } catch {}
    return DEFAULT_ENGINE;
  }

  function updatePickerIcon() {
    if (pickerIcon) {
      pickerIcon.innerHTML = ICONS[currentEngine] || "";
    }
  }

  function updateOptions() {
    optionButtons.forEach(function (btn) {
      const selected = btn.getAttribute("data-engine") === currentEngine;
      btn.setAttribute("aria-selected", selected ? "true" : "false");
    });
  }

  function setEngine(engineKey) {
    if (!ENGINES[engineKey]) engineKey = DEFAULT_ENGINE;
    currentEngine = engineKey;
    updatePickerIcon();
    updateOptions();

    try {
      localStorage.setItem(ENGINE_KEY, engineKey);
    } catch {}
  }

  function openOptions() {
    if (!optionsEl) return;
    optionsEl.hidden = false;
    if (picker) picker.setAttribute("aria-expanded", "true");
    const selected = optionButtons.find(function (btn) {
      return btn.getAttribute("data-engine") === currentEngine;
    });
    (selected || optionButtons[0]).focus();
  }

  function closeOptions(returnFocus) {
    if (!optionsEl) return;
    optionsEl.hidden = true;
    if (picker) picker.setAttribute("aria-expanded", "false");
    if (returnFocus && picker) picker.focus();
  }

  function focusOption(direction) {
    const active = document.activeElement;
    const currentIndex = optionButtons.indexOf(active);
    if (currentIndex < 0) return;
    let nextIndex = currentIndex + direction;
    if (nextIndex < 0) nextIndex = optionButtons.length - 1;
    if (nextIndex >= optionButtons.length) nextIndex = 0;
    optionButtons[nextIndex].focus();
  }

  if (picker && optionsEl && optionButtons.length) {
    // 用统一的官方彩色图标填充下拉项
    optionButtons.forEach(function (btn) {
      const engine = btn.getAttribute("data-engine");
      const iconSpan = btn.querySelector(".engine-option-icon");
      if (iconSpan && ICONS[engine]) {
        iconSpan.innerHTML = ICONS[engine];
      }
    });

    picker.addEventListener("click", function (e) {
      e.stopPropagation();
      if (optionsEl.hidden) {
        openOptions();
      } else {
        closeOptions(true);
      }
    });

    optionButtons.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const engine = btn.getAttribute("data-engine");
        setEngine(engine);
        closeOptions();
        input.focus();
      });

      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          focusOption(1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          focusOption(-1);
        } else if (e.key === "Escape") {
          e.preventDefault();
          closeOptions(true);
        } else if (e.key === "Tab") {
          closeOptions();
        }
      });
    });

    document.addEventListener("click", function (e) {
      if (!optionsEl.hidden && !optionsEl.contains(e.target) && !picker.contains(e.target)) {
        closeOptions();
      }
    });

    setEngine(getStoredEngine());
  }

  // ===== 壁纸功能 =====
  function getWallpaperUrls() {
    const el = document.getElementById("wallpaper-data");
    if (!el) return [];
    try {
      return JSON.parse(el.textContent) || [];
    } catch {
      return [];
    }
  }

  const wallpapers = getWallpaperUrls();
  let currentWallpaperUrl = "";

  function pickWallpaperUrl() {
    if (!wallpapers.length) return "";
    return wallpapers[Math.floor(Math.random() * wallpapers.length)];
  }

  function loadWallpaper() {
    if (!document.body.classList.contains("wallpaper-enabled")) return;
    const url = pickWallpaperUrl();
    if (!url) return;

    if (url === currentWallpaperUrl) return;

    const img = new Image();
    img.onload = function () {
      document.body.style.backgroundImage = "url(" + this.src + ")";
      currentWallpaperUrl = this.src;
    };
    img.src = url;
  }

  function setWallpaperEnabled(enabled) {
    if (enabled) {
      document.body.classList.add("wallpaper-enabled");
      loadWallpaper();
    } else {
      document.body.classList.remove("wallpaper-enabled");
      document.body.style.backgroundImage = "";
      currentWallpaperUrl = "";
    }
    try {
      localStorage.setItem(WALLPAPER_KEY, enabled ? "1" : "0");
    } catch {}
  }

  function initWallpaper() {
    let enabled = false;
    try {
      const stored = localStorage.getItem(WALLPAPER_KEY);
      enabled = stored === null ? false : stored === "1";
    } catch {
      enabled = false;
    }
    setWallpaperEnabled(enabled);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      const enabled = !document.body.classList.contains("wallpaper-enabled");
      setWallpaperEnabled(enabled);
    });
  }

  initWallpaper();

  // ===== 链接分页 =====
  (function () {
    const grid = document.getElementById("links-grid");
    const pagination = document.getElementById("links-pagination");
    if (!grid || !pagination) return;

    const PER_PAGE = 18;
    const cards = Array.from(grid.querySelectorAll(".link-card"));
    const totalPages = Math.ceil(cards.length / PER_PAGE);
    var currentPage = 0;

    if (totalPages <= 1) return;

    function showPage(page) {
      if (page < 0) page = totalPages - 1;
      if (page >= totalPages) page = 0;
      currentPage = page;
      var visibleCount = 0;
      cards.forEach(function (card, i) {
        const pageIndex = Math.floor(i / PER_PAGE);
        const visible = pageIndex === page;
        card.classList.toggle("hidden", !visible);
        if (visible) visibleCount++;
      });
      grid.classList.toggle("links-grid--sparse", visibleCount < PER_PAGE);
      const dots = pagination.querySelectorAll(".pagination-dot");
      dots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === page);
      });
    }

    // 创建分页圆点
    for (var i = 0; i < totalPages; i++) {
      var dot = document.createElement("button");
      dot.className = "pagination-dot" + (i === 0 ? " active" : "");
      dot.setAttribute("type", "button");
      dot.setAttribute("aria-label", "第" + (i + 1) + "页");
      dot.addEventListener("click", function (page) {
        return function () {
          showPage(page);
        };
      }(i));
      pagination.appendChild(dot);
    }

    // 键盘左右键切换
    document.addEventListener("keydown", function (e) {
      if (
        e.key === "ArrowLeft" &&
        document.activeElement === document.body
      ) {
        e.preventDefault();
        showPage(currentPage - 1);
      } else if (
        e.key === "ArrowRight" &&
        document.activeElement === document.body
      ) {
        e.preventDefault();
        showPage(currentPage + 1);
      }
    });

    // 鼠标滚轮切换（在链接区域滚动时，带节流）
    var quickLinks = document.querySelector(".quick-links");
    var wheelTimer = null;
    if (quickLinks) {
      quickLinks.addEventListener("wheel", function (e) {
        e.preventDefault();
        if (wheelTimer) return;
        wheelTimer = setTimeout(function () {
          wheelTimer = null;
        }, 600);
        if (e.deltaY > 0) {
          showPage(currentPage + 1);
        } else {
          showPage(currentPage - 1);
        }
      }, { passive: false });
    }

    pagination.hidden = false;
    showPage(0);
  })();

  // ===== 搜索建议 =====
  if (!input || !suggestionsEl) return;

  let suggestionItems = [];
  let activeIndex = -1;
  let debounceTimer = null;
  let currentScript = null;

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const safeQuery = escapeHtml(query).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp("(" + safeQuery + ")", "gi");
    return escapeHtml(text).replace(regex, "<mark>$1</mark>");
  }

  function renderSuggestions(list, query) {
    suggestionsEl.innerHTML = "";
    suggestionItems = [];
    activeIndex = -1;

    if (!list || list.length === 0) {
      hideSuggestions();
      return;
    }

    list.forEach(function (text, index) {
      const li = document.createElement("li");
      li.className = "suggestion-item";
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.setAttribute("data-index", index);
      li.innerHTML = '<img class="suggestion-icon" src="https://api.iowen.cn/favicon/' + encodeURIComponent(text) + '.png" alt="" width="16" height="16" loading="lazy" onerror="this.style.display=\'none\'"><span>' + highlightMatch(text, query) + '</span>';
      li.addEventListener("click", function () {
        doSearch(text);
      });
      suggestionsEl.appendChild(li);
      suggestionItems.push(li);
    });

    suggestionsEl.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function hideSuggestions() {
    suggestionsEl.hidden = true;
    suggestionsEl.innerHTML = "";
    suggestionItems = [];
    activeIndex = -1;
    input.setAttribute("aria-expanded", "false");
  }

  function setActiveIndex(index) {
    suggestionItems.forEach(function (item, i) {
      if (i === index) {
        item.setAttribute("aria-selected", "true");
      } else {
        item.setAttribute("aria-selected", "false");
      }
    });
    activeIndex = index;
  }

  function doSearch(query) {
    const q = (query || input.value).trim();
    if (q) {
      hideSuggestions();
      const engineUrl = ENGINES[currentEngine] ? ENGINES[currentEngine].url : ENGINES[DEFAULT_ENGINE].url;
      window.open(engineUrl + encodeURIComponent(q), "_self");
    }
  }

  // 使用百度 JSONP API 获取搜索建议
  window.__snowfoxSuggestCallback = function (data) {
    if (data && Array.isArray(data.s)) {
      renderSuggestions(data.s, data.q);
    } else {
      hideSuggestions();
    }
  };

  function fetchSuggestions(query) {
    if (!query) {
      hideSuggestions();
      return;
    }

    // 取消上一个未完成的请求
    if (currentScript && currentScript.parentNode) {
      currentScript.parentNode.removeChild(currentScript);
    }

    const script = document.createElement("script");
    const callbackName = "__snowfoxSuggestCallback";
    script.src =
      SUGGEST_API +
      "?wd=" +
      encodeURIComponent(query) +
      "&cb=" +
      callbackName +
      "&_=" +
      Date.now();
    script.async = true;
    script.onerror = function () {
      hideSuggestions();
    };

    currentScript = script;
    document.head.appendChild(script);
  }

  input.addEventListener("input", function () {
    const query = this.value.trim();
    clearTimeout(debounceTimer);

    if (!query) {
      hideSuggestions();
      return;
    }

    debounceTimer = setTimeout(function () {
      fetchSuggestions(query);
    }, 150);
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestionItems[activeIndex]) {
        doSearch(suggestionItems[activeIndex].textContent);
      } else {
        doSearch();
      }
      return;
    }

    if (!suggestionItems.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = activeIndex + 1;
      setActiveIndex(next >= suggestionItems.length ? 0 : next);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = activeIndex - 1;
      setActiveIndex(prev < 0 ? suggestionItems.length - 1 : prev);
    } else if (e.key === "Escape") {
      hideSuggestions();
      input.focus();
    }
  });

  // 热搜 API（百度热搜榜 JSONP）
  const HOT_API = "https://top.baidu.com/api/board?platform=wise&tab=realtime&rn=30";

  window.__snowfoxHotCallback = function (data) {
    try {
      if (data && data.success && data.data && Array.isArray(data.data.cards)) {
        var card = data.data.cards.find(function (c) { return c.component === "tabTextList"; });
        if (card && Array.isArray(card.content) && card.content.length > 0) {
          var items = card.content[0].content;
          if (Array.isArray(items)) {
            var hotWords = items.map(function (item) { return item.word || ""; }).filter(Boolean);
            if (hotWords.length > 0) {
              renderSuggestions(hotWords, "");
              return;
            }
          }
        }
      }
    } catch (e) {}
    hideSuggestions();
  };

  async function fetchHotSearch() {
    try {
      const proxyUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent(HOT_API);
      const res = await fetch(proxyUrl);
      const data = await res.json();
      window.__snowfoxHotCallback(data);
    } catch (e) {
      hideSuggestions();
    }
  }

  input.addEventListener("focus", function () {
    const query = this.value.trim();
    if (query) {
      fetchSuggestions(query);
    } else {
      fetchHotSearch();
    }
  });

  document.addEventListener("click", function (e) {
    if (!input.contains(e.target) && !suggestionsEl.contains(e.target)) {
      hideSuggestions();
    }
  });

  // / 键快速聚焦
  document.addEventListener("keydown", function (e) {
    if (
      e.key === "/" &&
      document.activeElement !== input &&
      !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
    ) {
      e.preventDefault();
      input.focus();
    }
  });

  // 搜索图标点击执行搜索
  const searchIcon = document.querySelector(".search-icon");
  if (searchIcon) {
    searchIcon.addEventListener("click", function () {
      const query = input.value.trim();
      if (query) {
        window.open(ENGINES[currentEngine].url + encodeURIComponent(query), "_self");
      } else {
        input.focus();
      }
    });
  }

  // ===== 网站分类浮层 =====
  (function () {
    const toggle = document.getElementById("sites-toggle");
    const modal = document.getElementById("sites-modal");
    const overlay = document.getElementById("sites-modal-overlay");
    const closeBtn = document.getElementById("sites-modal-close");

    if (!toggle || !modal || !overlay || !closeBtn) return;

    function openModal() {
      modal.classList.add("is-open");
      closeBtn.focus();
      document.body.style.overflow = "hidden";
    }

    function closeModal() {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      toggle.focus();
    }

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!modal.classList.contains("is-open")) {
        openModal();
      } else {
        closeModal();
      }
    });

    closeBtn.addEventListener("click", function () {
      closeModal();
    });

    overlay.addEventListener("click", function () {
      closeModal();
    });

    // Escape 键关闭
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  })();
})();
