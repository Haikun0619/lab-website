// ============================================================
// 实验室网站 —— 双语渲染与共享布局
// 每页 HTML 的 <body data-page="..."> 决定渲染内容；
// 根目录为中文，en/ 为英文；静态构建与浏览器共享同一套模板。
// ============================================================

(function (createPage) {
  'use strict';

  function memberFile(id) {
    if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) throw new Error('成员 id 不是有效的网址短名：' + id);
    return 'member-' + id + '.html';
  }
  function renderPage(page, lang, memberId) {
    return createPage(page, lang, memberId, memberFile).render();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {
    renderPage: renderPage,
    memberFile: memberFile,
    // 构建脚本据此为名册里的每位成员生成个人页；名册写坏时直接指出第几项
    memberIds: function () {
      // 用 Array.from 而不是 map：map 会跳过数组里的空位（多写一个逗号留下的洞），校验就落空了
      return Array.from(TEAM.members, function (m, i) {
        if (!m || typeof m !== 'object') throw new Error('TEAM.members 第 ' + (i + 1) + ' 项不是成员对象：多半是多了一个逗号，或少了花括号');
        return m.id;
      });
    },
    memberMeta: function (memberId, lang) { return createPage('member', lang, memberId, memberFile).meta(); },
    // 首页「最新动态」轮播的条目：构建脚本据此核对每条链接的目标页面和锚点确实存在
    feedItems: function (lang) { return createPage('home', lang, undefined, memberFile).feedItems(); },
    // 构建脚本据此校验 RESOURCES 数组；返回全部问题的说明
    validateResources: function (fileExists) { return createPage('resources', 'zh', undefined, memberFile).validateResources(fileExists); },
  };
  if (typeof document === 'undefined') return;

  var locale = document.documentElement.lang;
  var english = locale ? /^en(?:-|$)/i.test(locale) : /\/en\/(?:[^/]*)$/.test(window.location.pathname);
  createPage(document.body.dataset.page || 'home', english ? 'en' : 'zh', document.body.dataset.member, memberFile).mount();
})(function (page, lang, memberId, memberFile) {
  'use strict';

  // 全部内容页面，按页脚「快速链接」的排列顺序书写（不含首页）；文件名见 FILES。
  // 顶栏栏目不按这个顺序，结构在 data.js 的 NAV 里。
  var PAGES = ['home', 'about', 'research', 'team', 'gallery', 'pubs', 'resources', 'news', 'contact'];
  var FILES = { home: 'index.html', about: 'about.html', research: 'research.html', team: 'team.html', gallery: 'gallery.html', pubs: 'publications.html', resources: 'resources.html', news: 'news.html', contact: 'contact.html', pi: 'pi.html', notFound: '404.html' };
  // 所有个人主页归在「团队成员」下，不单独进入导航。
  var member = page === 'member' ? TEAM.members.find(function (m) { return m && m.id === memberId; }) : null;
  if (page === 'member') {
    if (!member) throw new Error('名册中没有这个成员：' + memberId);
    FILES.member = memberFile(member.id);
  }
  // 当前页在导航里对应的位置：个人页算作「团队成员」；NAV_OF[页面] 是它在顶栏上所属的栏目，
  // GROUP_OF[页面] 是它所在的下拉组（不在任何组里的页面没有这一项）
  var NAV_PAGE = page === 'pi' || page === 'member' ? 'team' : page;
  var NAV_OF = {}, GROUP_OF = {};
  NAV.forEach(function (item, i) {
    var where = 'NAV 第 ' + (i + 1) + ' 项';
    var isGroup = item && typeof item === 'object';
    var key = isGroup ? item.key : item;
    function needPage(p, what) {
      if (typeof p !== 'string' || !FILES[p]) throw new Error(where + ' 的' + what + '不是已有页面：' + p + '（可用的页面键：' + Object.keys(FILES).filter(function (k) { return k !== 'member'; }).join('、') + '）');
      if (NAV_OF[p]) throw new Error(where + '：页面 ' + p + ' 在导航里出现了两次');
    }
    needPage(key, isGroup ? 'key ' : '页面键 ');
    NAV_OF[key] = key;
    if (isGroup) {
      GROUP_OF[key] = key;
      if (!Array.isArray(item.children) || !item.children.length) throw new Error(where + '（' + key + '）的 children 要写成页面键数组');
      item.children.forEach(function (p, k) {
        // 第一个子项就是父项自己的页面（在下拉里再列一次），不算重复
        if (k === 0 && p === key) return;
        needPage(p, '子项页面键 ');
        NAV_OF[p] = key;
        GROUP_OF[p] = key;
      });
    }
  });
  PAGES.forEach(function (p) {
    if (!NAV_OF[p]) throw new Error('PAGES 里的 ' + p + ' 不在 NAV 中，从顶栏无法到达这个页面');
  });

  // 资源路径以实验室根目录为基准；同语言页面链接则始终在当前目录。
  function resource(path) {
    return esc((lang === 'en' && !/^(?:[a-z][\w+.-]*:|\/|#)/i.test(path) ? '../' : '') + path);
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  // 占位文本：橙色虚线下划线 + 小标签。note（可选）用悬停提示说明这段占位的来历，如「待负责人确认」
  function ph(text, note) {
    return '<span class="ph-text"' + (note ? ' title="' + esc(note) + '"' : '') + '>' + esc(text) + '</span><span class="ph-chip">' + (lang === 'zh' ? '占位' : 'TBD') + '</span>';
  }
  function T() { return SITE[lang]; }

  // ---------------- 导航 / 页脚 ----------------

  // 页面的名称：下拉组父页用组的文字（「关于我们」），其余页面用 nav 里自己的文字
  function pageLabel(p) {
    var t = T();
    return GROUP_OF[p] === p ? t.nav[p + 'Group'] : t.nav[p];
  }

  // 顶栏：结构来自 data.js 的 NAV。带下拉的父项本身是链接，子项在桌面端悬停 / 聚焦时展开（样式实现），
  // 窄屏的汉堡菜单里子项直接列在父项下面。展开状态 aria-expanded 由 mount() 同步。
  function navHtml() {
    var t = T();
    var current = NAV_PAGE, top = NAV_OF[current];
    var items = NAV.map(function (item) {
      var group = item && typeof item === 'object';
      var key = group ? item.key : item;
      var active = top === key;
      var badge = (key === 'contact') ? '<span class="nav-badge">' + esc(t.nav.badge) + '</span>' : '';
      if (!group) {
        return '<li class="nav-item' + (active ? ' active' : '') + '"><a href="' + FILES[key] + '"' + (active ? ' class="active" aria-current="page"' : '') + '>' +
          esc(t.nav[key]) + badge + '</a></li>';
      }
      var menu = item.children.map(function (p) {
        var on = p === current;
        // 个人页（负责人、成员）算在「团队成员」下：高亮，但它不是这个页面本身，aria-current 用 true
        return '<li' + (on ? ' class="active"' : '') + '><a href="' + FILES[p] + '"' + (on ? ' class="active" aria-current="' + (p === page ? 'page' : 'true') + '"' : '') + '>' +
          esc(t.nav[p]) + '</a></li>';
      }).join('');
      return '<li class="nav-item has-menu' + (active ? ' active' : '') + '">' +
        '<a class="nav-parent" href="' + FILES[key] + '" aria-haspopup="true" aria-expanded="false" aria-controls="nav-menu-' + esc(key) + '">' +
          esc(t.nav[key + 'Group']) + '<span class="nav-caret" aria-hidden="true">' + ICONS.caret + '</span></a>' +
        '<div class="nav-menu-wrap"><ul class="nav-menu" id="nav-menu-' + esc(key) + '">' + menu + '</ul></div>' +
      '</li>';
    }).join('');
    var brand = esc(LAB.name[lang]);
    return '<div class="wrap nav-inner">' +
        '<a class="brand" href="index.html" title="' + brand + '"><img src="' + resource(LAB.logo) + '" alt="" class="brand-logo">' +
        '<span class="brand-name">' + brand + '</span></a>' +
        '<nav class="nav-links" id="nav-links"><ul class="nav-list">' + items + '</ul></nav>' +
        '<a id="btn-lang" class="lang-btn" href="' + (lang === 'zh' ? 'en/' : '../') + FILES[page] + '" lang="' + (lang === 'zh' ? 'en' : 'zh-CN') + '">' + esc(t.toggleTo) + '</a>' +
        '<button id="btn-burger" class="nav-burger" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Menu"><span></span><span></span><span></span></button>' +
      '</div>';
  }

  // 页脚「快速链接」：平铺列出 PAGES 里的全部页面（不含首页）
  function footerHtml() {
    var t = T();
    var links = PAGES.filter(function (p) { return p !== 'home'; }).map(function (p) {
      return '<a href="' + FILES[p] + '">' + esc(pageLabel(p)) + '</a>';
    }).join('');
    var partners = PARTNERS.map(function (p) {
      return '<a href="' + resource(p.url) + '" target="_blank" rel="noopener">' + esc(p[lang]) + '</a>';
    }).join('');
    return '<div class="wrap foot-grid">' +
        '<div class="foot-col foot-about"><a class="brand brand-light" href="index.html">' +
          '<img src="' + resource(LAB.logo) + '" alt=""><span>' + esc(LAB.name[lang]) + '</span></a>' +
          '<p>' + esc(t.footer.about) + '</p></div>' +
        '<div class="foot-col"><h4>' + esc(t.footer.linksTitle) + '</h4><div class="foot-links">' + links + '</div></div>' +
        '<div class="foot-col"><h4>' + esc(t.footer.partnersTitle) + '</h4><div class="foot-links">' + partners + '</div></div>' +
        '<div class="foot-col"><h4>' + esc(t.footer.contactTitle) + '</h4>' +
          '<p><a href="mailto:' + LAB.piEmail + '">' + esc(LAB.piEmail) + '</a></p>' +
          '<p>' + esc(LAB.address[lang]) + '</p></div>' +
      '</div>' +
      '<div class="foot-bottom"><div class="wrap foot-bottom-inner">' +
        '<span>© ' + new Date().getFullYear() + ' ' + esc(t.footer.copyright) + '</span>' +
        // 「本站含占位内容」小章受 LAB.draft 开关控制，正式上线前关掉
        (LAB.draft ? '<span class="ph-chip ph-chip-dark">' + esc(t.footer.phNote) + '</span>' : '') +
      '</div></div>' +
      '<button id="btn-top" class="btn-top" type="button" aria-label="' + (lang === 'zh' ? '回到顶部' : 'Back to top') + '">↑</button>';
  }

  // ---------------- 公共组件 ----------------

  // 下拉组内的页面（实验室简介 / 团队成员 / 团队风采）在横幅下方有一条子导航：依次列出组里的页面，当前项高亮。
  // 平板横屏等只能点按、不能悬停的设备上，点父项进入 about 页后靠它到达另外两页。不在任何组里的页面不输出。
  function subnavHtml() {
    var group = NAV.find(function (item) { return item && typeof item === 'object' && GROUP_OF[page] === item.key; });
    if (!group) return '';
    var t = T();
    var links = group.children.map(function (p) {
      return '<a href="' + FILES[p] + '"' + (p === page ? ' class="active" aria-current="page"' : '') + '>' + esc(t.nav[p]) + '</a>';
    }).join('<span class="subnav-sep" aria-hidden="true">·</span>');
    return '<nav class="subnav" aria-label="' + esc(t.nav[group.key + 'Group']) + '"><div class="wrap subnav-inner">' + links + '</div></nav>';
  }

  function banner() {
    var t = T();
    return '<div class="page-banner"><div class="wrap">' +
        '<div class="crumb"><a href="index.html">' + esc(t.nav.home) + '</a><span>/</span><span>' + esc(pageLabel(page)) + '</span></div>' +
        '<h1 class="reveal">' + esc(t.titles[page]) + '</h1>' +
        '<p class="banner-sub reveal">' + esc(t.subtitles[page]) + '</p>' +
      '</div></div>' + subnavHtml();
  }

  // 分区标题：朱红短线 + 等宽大写 kicker + 标题，一律左对齐。
  // 标准级（页面级分区）标题 32px；compact 为紧凑级（个人页的分区、联系页），标题 24px、间距收小。
  // kicker 与标题同文时（只出现在英文页，如 Datasets / Datasets）不再重复那一行
  function secHead(kicker, title, sub, compact) {
    var sameKicker = String(kicker).toLowerCase() === String(title).toLowerCase();
    return '<div class="sec-head' + (compact ? ' compact' : '') + ' reveal">' +
      (sameKicker ? '' : '<p class="sec-kicker">' + esc(kicker) + '</p>') +
      '<h2>' + esc(title) + '</h2>' +
      (sub ? '<p class="sec-sub">' + esc(sub) + '</p>' : '') +
    '</div>';
  }

  // ---- 论文筛选状态与工具 ----
  var pubFilter = { year: 'all', dir: 'all' };

  function dirOfPub(idx) {
    for (var i = 0; i < RESEARCH.length; i++) {
      if (RESEARCH[i].pubs.indexOf(idx) > -1) return RESEARCH[i].id;
    }
    return 'other';
  }

  function bibtexOf(p) {
    var authors = p.authors.map(function (a) {
      var parts = a.split(' ');
      var family = parts.pop();
      return parts.length ? family + ', ' + parts.join(' ') : a;
    }).join(' and ');
    var first = p.authors[0] ? p.authors[0].split(' ').pop() : 'lab';
    var key = first + p.year + (p.title.replace(/[^A-Za-z]/g, '').slice(0, 6) || 'x');
    var fields = [];
    fields.push(['title', p.title]);
    fields.push(['author', authors]);
    fields.push(p.conf ? ['booktitle', p.venue] : ['journal', p.venue]);
    var m = (p.detail || '').match(/^(\d+)(?:\((\d+)\))?:\s*(\S+)$/);
    if (m) {
      fields.push(['volume', m[1]]);
      if (m[2]) fields.push(['number', m[2]]);
      fields.push(['pages', m[3]]);
    }
    fields.push(['year', p.year]);
    if (p.doi) fields.push(['doi', p.doi]);
    var body = fields.map(function (f, i) {
      var pad = Math.max.apply(null, fields.map(function (x) { return x[0].length; }));
      return '  ' + (f[0] + ' ').padEnd(pad + 1) + '= {' + f[1] + '}' + (i < fields.length - 1 ? ',' : '');
    }).join('\n');
    return '@' + (p.conf ? 'inproceedings' : 'article') + '{' + key + ',\n' + body + ',\n}';
  }

  function pubToolbarHtml() {
    var t = T().pubs;
    var years = [];
    PUBLICATIONS.forEach(function (p) { if (years.indexOf(p.year) === -1) years.push(p.year); });
    years.sort(function (a, b) { return b - a; });
    function chipGroup(label, options, current, attr) {
      return '<div class="chip-group"><span class="chip-label">' + esc(label) + '</span>' +
        options.map(function (o) {
          var v = o.v, name = o.n;
          var on = current === v ? ' on' : '';
          return '<button class="chip' + on + '" type="button" data-' + attr + '="' + v + '">' + esc(name) + '</button>';
        }).join('') + '</div>';
    }
    var yearOpts = [{ v: 'all', n: t.filterAll }].concat(years.map(function (y) { return { v: String(y), n: String(y) }; }));
    var dirDefs = RESEARCH.map(function (r) { return { v: r.id, n: r[lang].name }; });
    dirDefs.push({ v: 'other', n: t.dirOther });
    var dirOpts = [{ v: 'all', n: t.filterAll }].concat(dirDefs);
    return '<div class="pub-toolbar reveal">' +
      chipGroup(t.yearLabel, yearOpts, pubFilter.year, 'y') +
      chipGroup(t.dirLabel, dirOpts, pubFilter.dir, 'd') +
    '</div>';
  }

  // 每篇论文的锚点 id：由 DOI 转成，首页轮播按它链接过来；没有 DOI 的论文用它在列表里的序号
  function publicationId(p, idx) {
    return p.doi ? pubAnchorId(p.doi) : 'pub-' + idx;
  }

  // 论文列表和首页成果卡片共用：负责人的完整署名加粗；论文列表里通讯作者另加 *
  function authorHtml(a, corr) {
    return a === 'Zheng Haikun' ? '<strong>' + esc(a) + (corr ? '<sup class="corr">*</sup>' : '') + '</strong>' : esc(a);
  }

  function publicationHtml(p, idx, sourceIndex) {
    var authors = p.authors.map(function (a) { return authorHtml(a, p.corr); }).join(', ');
    var title = p.doi
      ? '<a class="pub-title" href="https://doi.org/' + esc(p.doi) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a>'
      : '<span class="pub-title">' + esc(p.title) + '</span>';
    var meta = '<span class="venue-badge">' + esc(p.venue) + '</span>' +
      (p.detail ? '<span class="pub-detail">' + esc(p.detail) + '</span>' : '') +
      (p.conf ? '<span class="conf-badge">Conf</span>' : '') +
      (p.pdf ? '<a class="btn btn-mini" href="' + resource(p.pdf) + '" target="_blank" rel="noopener">' + (lang === 'zh' ? '查看 PDF' : 'View PDF') + '</a>' : '');
    return '<div class="pub reveal" id="' + publicationId(p, sourceIndex) + '"><span class="pub-idx">[' + idx + ']</span><div class="pub-body">' +
      (authors ? '<p class="pub-authors">' + authors + '</p>' : '') +
      '<p class="pub-main">' + title + '</p>' +
      '<p class="pub-meta">' + meta + '<button class="pub-copy" type="button" data-i="' + sourceIndex + '" title="BibTeX">' + ICONS.copy + '<span>' + esc(T().pubs.copyBib) + '</span></button></p>' +
    '</div></div>';
  }

  function yearGroupsHtml() {
    var groups = new Map();
    PUBLICATIONS.forEach(function (p, i) {
      if (pubFilter.year !== 'all' && String(p.year) !== pubFilter.year) return;
      if (pubFilter.dir !== 'all' && dirOfPub(i) !== pubFilter.dir) return;
      if (!groups.has(p.year)) groups.set(p.year, []);
      groups.get(p.year).push(i);
    });
    return Array.from(groups.keys()).sort(function (a, b) { return b - a; }).map(function (y) {
      var items = groups.get(y);
      var countLabel = lang === 'zh' ? items.length + ' 篇' : items.length + ' papers';
      return '<h3 class="pub-year reveal"><span class="py">' + y + '</span><span class="py-n">' + countLabel + '</span></h3>' +
        '<div class="pub-list">' + items.map(function (idx, i) { return publicationHtml(PUBLICATIONS[idx], i + 1, idx); }).join('') + '</div>';
    }).join('');
  }

  // 中国专利申请号的校验位：前 12 位依次乘 2,3,…,9,2,3,4,5，求和后除以 11 的余数（10 记作 X）。
  // 号码抄错时校验位多半对不上，所以构建时顺带校验。
  function patentCheckDigit(stem) {
    var w = [2, 3, 4, 5, 6, 7, 8, 9, 2, 3, 4, 5], sum = 0;
    for (var i = 0; i < 12; i++) sum += (+stem.charAt(i)) * w[i];
    sum %= 11;
    return sum === 10 ? 'X' : String(sum);
  }

  // 某一类（inv 授权发明、util 授权实用新型、app 已公开申请、sw 软著）的记录；写错时构建直接报错并指出是第几条
  function patentRows(type) {
    var bad = PATENTS.filter(function (p) { return ['inv', 'util', 'app', 'sw'].indexOf(p.type) < 0; });
    if (bad.length) throw new Error('PATENTS 第 ' + (PATENTS.indexOf(bad[0]) + 1) + ' 条的 type 只能是 inv、util、app 或 sw：' + bad[0].type);
    return PATENTS.filter(function (p) { return p.type === type && (page !== 'pi' || !p.labOnly); }).map(function (p) {
      var where = 'PATENTS 第 ' + (PATENTS.indexOf(p) + 1) + ' 条';
      if (!p.zh || !p.en) throw new Error(where + '要同时写出 zh 和 en 名称');
      if (type === 'sw') {
        if (!/^\d{4}SR\d{7}$/.test(p.id || '')) throw new Error(where + '的软件著作权登记号应形如 2023SR0346735：' + p.id);
        return p;
      }
      var m = /^(ZL|CN)(\d{12})\.([0-9X])$/.exec(p.id || '');
      if (!m) throw new Error(where + '的专利号 / 申请号应形如 ZL202110612654.X 或 CN202210778212.7：' + p.id);
      if (patentCheckDigit(m[2]) !== m[3]) throw new Error(where + '的校验位不对，第 13 位应是 ' + patentCheckDigit(m[2]) + '：' + p.id);
      if ((type === 'app') !== (m[1] === 'CN')) throw new Error(where + (type === 'app' ? '是专利申请，号码应以 CN 开头：' : '是授权专利，号码应以 ZL 开头：') + p.id);
      if (!/^\d{4}\.\d{2}\.\d{2}$/.test(p.date || '')) throw new Error(where + '的 date 要写成申请日，格式 YYYY.MM.DD：' + p.date);
      return p;
    });
  }

  // 各张表输出相同的 <colgroup>（名称列自适应、编号列与日期列定宽），编号列在不同表里才对齐；
  // 分组标题里的 {n} 用本表的行数填入。没有记录的类型不输出；专利的日期格写「申请日: …」，软著没有登记日期就留空
  function patentTable(type, label, idLabel) {
    var rows = patentRows(type);
    if (!rows.length) return '';
    var t = T().pubs;
    return '<div class="reveal"><h3 class="pat-group">' + esc(fill(label, { n: rows.length })) + '</h3>' +
      '<table class="patent-table"><colgroup><col><col class="pt-id"><col class="pt-date"></colgroup><tbody>' +
      rows.map(function (p) {
        var name = lang === 'zh' ? p.zh : p.en + ' (' + p.zh + ')';
        var date = p.date ? esc(type === 'sw' ? t.registeredOn : t.filedOn) + ': ' + esc(p.date) : '';
        var holders = p.holders ? '<div class="copyright-holders">' + esc(t.copyrightHolders) + '：' + esc(text(p.holders)) + '</div>' : '';
        return '<tr><td>' + esc(name) + holders + '</td><td class="pid">' + esc(idLabel) + ': ' + esc(p.id) + '</td><td class="pdate">' + date + '</td></tr>';
      }).join('') +
      '</tbody></table></div>';
  }

  // ---------------- 各页面渲染 ----------------

  // ---- 首页「最新动态」轮播 ----
  // 数据来自 data.js 的来源注册表 FEED_SOURCES 和手动条目 FEED_EXTRA，在这里统一成
  // { type, date, img, title: { zh, en }, href }；下面的轮播代码只认这个格式，不关心条目来自哪里。
  // 日期统一为 YYYY-MM-DD；未定的部分写 XX，徽章里显示 --
  function newsDateParts(date) {
    var m = /^(\d{4})-(\d{2}|XX)-(\d{2}|XX)$/.exec(String(date || ''));
    if (!m) throw new Error('动态的 date 请写成 YYYY-MM-DD（未定的部分写 XX）：' + date);
    return { y: m[1], m: m[2], d: m[3] };
  }
  function newsSortKey(n) {
    var p = newsDateParts(n.date);
    // 未定的月、日按 00 计：排在同一年里已定日期的条目之后
    return p.y + '-' + (p.m === 'XX' ? '00' : p.m) + '-' + (p.d === 'XX' ? '00' : p.d);
  }
  // 站内相对地址：同语言目录下的一个 .html 文件，可带 #锚点。不接受协议、绝对路径和其他目录
  function isInSiteHref(href) {
    return typeof href === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]*\.html(?:#[A-Za-z0-9_.-]+)?$/.test(href);
  }
  // 图片：以 images/ 开头的站内相对路径
  function isSiteImage(path) {
    return typeof path === 'string' && /^images\/[A-Za-z0-9_\-./]+$/.test(path) && path.indexOf('..') === -1;
  }
  // 校验一条统一格式的条目并补上类型和小标签；where 用在报错信息里，指出是哪一条
  function feedItem(raw, type, label, where) {
    if (!raw || typeof raw !== 'object') throw new Error(where + ' 不是 { date, img, title, href } 这样的对象');
    if (!isInSiteHref(raw.href)) throw new Error(where + ' 的 href 只能是站内相对地址（如 news.html#news-0、research.html）：' + raw.href);
    if (!isSiteImage(raw.img)) throw new Error(where + ' 的 img 请写成以 images/ 开头的站内相对路径：' + raw.img);
    if (!raw.title || !raw.title.zh || !raw.title.en) throw new Error(where + ' 的 title 要同时给出 zh 和 en');
    newsDateParts(raw.date);
    return { type: type, label: label, date: raw.date, img: raw.img, title: raw.title, href: raw.href, viewId: raw.viewId };
  }
  // 汇总所有来源和手动条目：按日期倒序（日期相同的保持注册表顺序），最多 6 条
  function feedItems() {
    var labels = {};
    FEED_SOURCES.forEach(function (s, k) {
      if (!s || typeof s.type !== 'string' || !s.type || labels[s.type]) throw new Error('FEED_SOURCES 第 ' + (k + 1) + ' 项的 type 缺失或重复');
      if (!s.label || !s.label.zh || !s.label.en || typeof s.collect !== 'function') throw new Error('FEED_SOURCES 第 ' + (k + 1) + ' 项（' + s.type + '）要有 label: { zh, en } 和 collect()');
      labels[s.type] = s.label;
    });
    var items = [];
    FEED_SOURCES.forEach(function (s, k) {
      var list = s.collect();
      if (!Array.isArray(list)) throw new Error('FEED_SOURCES 第 ' + (k + 1) + ' 项（' + s.type + '）的 collect() 要返回数组');
      list.forEach(function (raw, i) {
        if (raw) items.push(feedItem(raw, s.type, s.label, 'FEED_SOURCES 第 ' + (k + 1) + ' 项（' + s.type + '）的第 ' + (i + 1) + ' 条'));
      });
    });
    FEED_EXTRA.forEach(function (raw, i) {
      if (!raw || !labels[raw.type]) throw new Error('FEED_EXTRA 第 ' + (i + 1) + ' 条的 type 必须是 FEED_SOURCES 里已登记的类型：' + (raw && raw.type));
      items.push(feedItem(raw, raw.type, labels[raw.type], 'FEED_EXTRA 第 ' + (i + 1) + ' 条'));
    });
    return items.sort(function (a, b) { return newsSortKey(b).localeCompare(newsSortKey(a)); }).slice(0, 6);
  }
  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, function (_, k) { return values[k]; });
  }

  // 幻灯片全部写进 HTML，轨道靠 CSS scroll-snap 横向排列；浏览器脚本只补自动播放、圆点和方向键
  function newsCarouselHtml(slides) {
    var t = T().news, total = slides.length, months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    function label(template, n) { return esc(fill(template, { n: n, m: total })); }
    function shown(part) { return part === 'XX' ? '--' : part; }
    return '<div class="news-carousel reveal" style="--n:' + total + '"' + (total === 1 ? ' data-single="true"' : '') + ' role="region" aria-roledescription="carousel" aria-label="' + esc(t.carouselLabel) + '">' +
      '<div class="news-track">' + slides.map(function (s, k) {
        var title = esc(s.title[lang]), type = esc(s.label[lang]), p = newsDateParts(s.date);
        // 读屏时念成「类型：标题，日期」：日期完整的念年月日，只到月的念年月，月份未定只说「日期待定」
        var spoken = p.m === 'XX' ? t.dateUndated
          : p.d === 'XX' ? fill(t.monthSpoken, { y: p.y, m: +p.m, mon: months[+p.m - 1] })
          : fill(t.dateSpoken, { y: p.y, m: +p.m, d: +p.d, mon: months[+p.m - 1] });
        return '<div class="news-slide" role="group" aria-roledescription="' + esc(t.slideRole) + '" aria-label="' + label(t.slideLabel, k + 1) + '">' +
          '<a class="news-slide-link" href="' + esc(s.href) + '" title="' + title + '" aria-label="' + type + (lang === 'zh' ? '：' : ': ') + title + (lang === 'zh' ? '，' : ', ') + esc(spoken) + '">' +
            '<img class="news-img" src="' + resource(s.img) + '" alt="' + title + '"' + (k ? ' loading="lazy"' : '') + '>' +
            // 左上角：日期章 + 类型小标签
            '<span class="news-badges" aria-hidden="true">' +
              '<span class="news-day"><span class="news-day-num">' + shown(p.d) + '</span><span class="news-day-ym">' + p.y + '.' + shown(p.m) + '</span></span>' +
              '<span class="news-type">' + type + '</span>' +
            '</span>' +
            '<span class="news-caption" aria-hidden="true"><span class="news-slide-title">' + title + '</span>' + newsViewHtml(s.viewId) + '</span>' +
          '</a>' +
          // 只在打印时出现：第一张配大图，其余只留「日期 · 类型 · 标题」
          '<p class="news-print-line"><span class="np-date">' + p.y + '.' + shown(p.m) + '.' + shown(p.d) + '</span><span class="np-type">' + type + ' · </span>' + title + '</p>' +
        '</div>';
      }).join('') + '</div>' +
      '<div class="news-dots" role="group" aria-label="' + esc(t.dotsLabel) + '">' + slides.map(function (s, k) {
        return '<button class="news-dot" type="button" data-i="' + k + '" aria-label="' + label(t.dotLabel, k + 1) + '"' + (k ? '' : ' aria-current="true"') + '></button>';
      }).join('') + '</div>' +
      '<button class="news-toggle" type="button" data-state="playing" aria-label="' + esc(t.pause) + '">' +
        '<span class="ic-pause">' + ICONS.pause + '</span><span class="ic-play">' + ICONS.play + '</span>' +
      '</button>' +
    '</div>';
  }

  // 首页的第一个内容区：标题行 + 轮播。一条可显示的动态都没有时返回空串，整个区块不输出
  function homeNewsHtml(t) {
    var slides = feedItems();
    if (!slides.length) return '';
    return '<div class="news-head reveal">' +
        '<div class="sec-head"><p class="sec-kicker">' + esc(t.newsKicker) + '</p><h2>' + esc(t.newsTitle) + '</h2></div>' +
        '<a class="link-more news-more" href="news.html">' + esc(t.newsMore) + '</a>' +
      '</div>' + newsCarouselHtml(slides);
  }

  // ---- 站点数据条（学术论文 / 授权专利 / 软件著作权 / 科研项目）----
  // 首页首屏底部和「关于我们」页各放一条，共用这一个函数；标签来自 SITE.*.about.stats，数字全部由数据计算，不写死。
  // 团队人数暂不列入：名册目前只有 2 人，放进数据条显得单薄。
  function siteStat(key) {
    if (key === 'papers') return PUBLICATIONS.length;
    if (key === 'patents') return PATENTS.filter(function (p) { return p.type === 'inv' || p.type === 'util'; }).length;
    if (key === 'software') return PATENTS.filter(function (p) { return p.type === 'sw'; }).length;
    if (key === 'projects') return PROJECTS.zh.length;
    throw new Error('SITE.*.about.stats 里有不认识的 key：' + key);
  }

  // extra 是加在这条数据条上的附加类名，用来区分两处的间距
  function siteStatsHtml(extra) {
    return '<div class="hero-stats site-stats ' + extra + ' reveal">' + T().about.stats.map(function (s) {
      return '<div class="stat"><span class="stat-num">' + siteStat(s.key) + '</span><span class="stat-label">' + esc(text(s.label)) + '</span></div>';
    }).join('') + '</div>';
  }

  // ---- 「关于我们」页：简介两段 + 概况卡片（左右两栏）→ 数据条 → 入口卡片 ----
  // 页面标题在横幅里，正文不再重复一个同名标题
  function renderAbout() {
    var t = T(), a = t.about;
    var paragraphs = a.paragraphs.map(function (p) {
      // 整段占位的只有 placeholder；否则是正文 text，可在文末带一个占位标记 note
      if (p.placeholder) return '<p class="about-p">' + ph(p.placeholder) + '</p>';
      return '<p class="about-p">' + esc(p.text) + (p.note ? ' ' + ph(p.note) : '') + '</p>';
    }).join('');
    var facts = a.facts.map(function (f) {
      if (!f.from && !f.placeholder && !f.value) throw new Error('SITE.*.about.facts 里的「' + f.label + '」没有值：请填 value、from 或 placeholder');
      var value = f.from === 'pi' ? '<a href="' + LAB.piSite + '">' + esc(t.pi.name) + '</a>'
        : f.from === 'research' ? '<ul class="about-dirs">' + RESEARCH.map(function (r) {
            return '<li><a href="' + FILES.research + '#' + r.id + '">' + esc(r[lang].name) + '</a></li>';
          }).join('') + '</ul>'
        : f.placeholder ? ph(f.placeholder)
        : esc(text(f.value));
      return '<div><dt>' + esc(text(f.label)) + '</dt><dd>' + value + '</dd></div>';
    }).join('');
    // 页面底部的入口卡片：沿用首页「研究方向」卡片的样式
    var more = a.moreLinks.map(function (l, i) {
      if (!FILES[l.key]) throw new Error('SITE.*.about.moreLinks 第 ' + (i + 1) + ' 项的 key 不是已有页面：' + l.key);
      if (!ICONS[l.icon]) throw new Error('SITE.*.about.moreLinks 第 ' + (i + 1) + ' 项的 icon 不在 ICONS 里：' + l.icon);
      return '<a class="r-card reveal" href="' + FILES[l.key] + '" style="--d:' + (i * 0.07) + 's">' +
        '<span class="r-icon">' + ICONS[l.icon] + '</span>' +
        '<h3>' + esc(t.nav[l.key]) + '</h3>' +
        '<p>' + esc(text(l.text)) + '</p>' +
        '<span class="r-more">' + (lang === 'zh' ? '查看详情' : 'Details') + ICONS.arrow + '</span>' +
      '</a>';
    }).join('');
    return banner() +
      '<section class="sec"><div class="wrap">' +
        '<div class="about-grid">' +
          '<div class="about-text reveal">' + paragraphs +
            // 可选照片：填了 SITE.*.about.img 才输出
            (a.img ? '<p class="about-img"><img src="' + resource(a.img) + '" alt="" loading="lazy"></p>' : '') +
          '</div>' +
          '<dl class="about-card reveal">' + facts + '</dl>' +
        '</div>' +
        siteStatsHtml('about-stats') +
      '</div></section>' +
      '<section class="sec sec-alt"><div class="wrap">' +
        secHead(t.kickers.explore, text(a.moreTitle)) +
        '<div class="r-grid about-links">' + more + '</div>' +
      '</div></section>';
  }

  // ---- 开放资源页 ----
  var RESOURCE_KINDS = ['dataset', 'code', 'tool'];
  var RESOURCE_STATUSES = ['open', 'request', 'soon'];
  // 三个分区：id 是页面锚点，kind 是放进该分区的资源类型
  var RESOURCE_SECTIONS = [{ id: 'datasets', kind: 'dataset' }, { id: 'code', kind: 'code' }, { id: 'tools', kind: 'tool' }];

  function paperOf(doi) { return PUBLICATIONS.find(function (p) { return p.doi === doi; }); }

  // 校验 RESOURCES，返回全部问题的说明（第几条、哪个字段）；没有问题时是空数组。
  // fileExists 只由构建脚本传入，用来检查图片文件是否存在。
  function validateResources(fileExists) {
    var issues = [], seen = {};
    RESOURCES.forEach(function (r, i) {
      if (!r || typeof r !== 'object') { issues.push('RESOURCES 第 ' + (i + 1) + ' 条不是对象'); return; }
      var at = 'RESOURCES 第 ' + (i + 1) + ' 条（' + (r.id || '缺 id') + '）';
      function bad(field, rule, value) { issues.push(at + ' 的 ' + field + rule + (value !== undefined ? '：' + value : '')); }
      if (typeof r.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)) bad('id', ' 只能用小写字母、数字和连字符', r.id);
      else if (seen[r.id]) bad('id', ' 与第 ' + seen[r.id] + ' 条重复', r.id);
      else seen[r.id] = i + 1;
      if (RESOURCE_KINDS.indexOf(r.kind) < 0) bad('kind', " 必须是 'dataset'、'code' 或 'tool'", r.kind);
      if (RESOURCE_STATUSES.indexOf(r.status) < 0) bad('status', " 必须是 'open'、'request' 或 'soon'", r.status);
      if (r.status === 'open' && !r.license) bad('license', '：status 为 open 的资源必须填写许可协议');
      if (r.links !== undefined && !Array.isArray(r.links)) bad('links', ' 必须是数组');
      (Array.isArray(r.links) ? r.links : []).forEach(function (l, k) {
        if (!l || typeof l.url !== 'string' || !/^https:\/\/\S+$/i.test(l.url)) bad('links', ' 第 ' + (k + 1) + ' 项的 url 必须是 https 地址', l && l.url);
      });
      if (r.papers !== undefined && !Array.isArray(r.papers)) bad('papers', ' 必须是 DOI 数组');
      (Array.isArray(r.papers) ? r.papers : []).forEach(function (d, k) {
        if (!paperOf(d)) bad('papers', ' 第 ' + (k + 1) + ' 项的 DOI 在 PUBLICATIONS 中找不到', d);
      });
      if (r.img !== undefined) {
        if (!isSiteImage(r.img)) bad('img', ' 必须是 images/ 下的站内相对路径', r.img);
        else if (fileExists && !fileExists(r.img)) bad('img', ' 的文件不存在', r.img);
      }
      ['name', 'summary'].forEach(function (f) {
        if (!r[f] || !r[f].zh || !r[f].en) bad(f, ' 要同时给出 zh 和 en');
      });
    });
    return issues;
  }

  // 一张资源卡片。i 是这条资源在 RESOURCES 里的下标，「引用」按钮靠它找到相关论文
  function resourceCardHtml(r, i) {
    var t = T().resources;
    var links = (r.links || []).map(function (l) {
      return '<a class="btn btn-mini" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
    }).join('');
    var papers = (r.papers || []).map(function (doi, k) {
      var p = paperOf(doi);
      if (!p) return '';
      return '<a class="res-paper" href="publications.html#' + pubAnchorId(doi) + '" title="' + esc(p.title) + '">' +
        esc(t.paperLabel + (r.papers.length > 1 ? ' ' + (k + 1) : '')) + '</a>';
    }).join('');
    var facts = (r.facts || []).map(function (f) {
      return '<div><dt>' + esc(text(f.label)) + '</dt><dd>' + esc(text(f.value)) + '</dd></div>';
    }).join('');
    var meta = [r.version ? 'v' + r.version : '', r.updated || ''].filter(Boolean).join(' · ');
    return '<article class="res-card reveal" id="res-' + esc(r.id) + '">' +
      '<div class="res-top"><span class="res-kind">' + esc(t.kinds[RESOURCE_KINDS.indexOf(r.kind)]) + '</span>' +
        (meta ? '<span class="res-meta">' + esc(meta) + '</span>' : '') +
        '<span class="res-status st-' + esc(r.status) + '">' + esc(t.status[r.status]) + '</span></div>' +
      (r.img ? '<div class="res-img"><img src="' + resource(r.img) + '" alt="" loading="lazy"></div>' : '') +
      '<h3 class="res-title">' + esc(text(r.name)) + '</h3>' +
      '<p class="res-summary">' + esc(text(r.summary)) + '</p>' +
      (facts ? '<dl class="res-facts">' + facts + '</dl>' : '') +
      '<div class="res-foot">' +
        (r.license ? '<span class="res-license">' + esc(r.license) + '</span>' : '') + links + papers +
        (papers ? '<button class="pub-copy" type="button" data-res="' + i + '" title="BibTeX">' + ICONS.copy + '<span>' + esc(t.cite) + '</span></button>' : '') +
      '</div>' +
    '</article>';
  }

  function renderResources() {
    var t = T().resources, k = T().kickers;
    var mail = '<a href="mailto:' + LAB.piEmail + '">' + esc(LAB.piEmail) + '</a>';
    var sections = RESOURCE_SECTIONS.map(function (s, i) {
      var cards = RESOURCES.map(function (r, n) { return r.kind === s.kind ? resourceCardHtml(r, n) : ''; }).join('');
      return '<section class="sec' + (i % 2 ? ' sec-alt' : '') + '" id="' + s.id + '"><div class="wrap">' +
        secHead(k[s.id], t.sections[s.id]) +
        (cards ? '<div class="res-grid">' + cards + '</div>' : '<p class="res-empty reveal">' + esc(t.empty) + mail + '</p>') +
      '</div></section>';
    }).join('');
    var usage = t.usage.items.map(function (item, i) {
      return '<li class="reveal" style="--d:' + (i % 2 * 0.06) + 's"><h3>' + esc(text(item.title)) + '</h3>' +
        '<p>' + esc(text(item.text)) + (item.note ? ' ' + ph(item.note) : '') + '</p></li>';
    }).join('');
    return banner() +
      '<section class="res-intro"><div class="wrap"><p class="reveal">' + esc(t.intro) + mail + '</p></div></section>' +
      sections +
      '<section class="sec sec-alt" id="usage"><div class="wrap">' +
        secHead(k.usage, t.usage.title) +
        '<ol class="usage-list">' + usage + '</ol>' +
      '</div></section>';
  }

  // 团队风采页的照片网格：每张照片的锚点是 life-<序号>，与首页轮播里的链接对应
  function lifeGridHtml() {
    var t = T().gallery;
    return TEAM_LIFE.map(function (g, i) {
      // 占位图（photo-slot.svg）保留杏色虚线框和「照片占位」小标签；换成真实照片后自动去掉
      var slot = g.img === 'images/photo-slot.svg';
      var p = g.date ? newsDateParts(g.date) : null;
      return '<figure class="life-item reveal" id="life-' + i + '"' + (i % 3 ? ' style="--d:' + (i % 3 * 0.06) + 's"' : '') + '>' +
        '<div class="life-photo' + (slot ? ' ph-box' : '') + '">' +
          '<img src="' + resource(g.img) + '" alt="' + esc(g[lang]) + '"' + (i > 2 ? ' loading="lazy"' : '') + '>' +
          (slot ? '<span class="ph-chip ph-float">' + esc(t.phPhoto) + '</span>' : '') +
        '</div>' +
        '<figcaption><span>' + esc(g[lang]) + '</span>' +
          (p ? '<span class="life-date">' + p.y + '.' + (p.m === 'XX' ? '--' : p.m) + '.' + (p.d === 'XX' ? '--' : p.d) + '</span>' : '') +
        '</figcaption>' +
      '</figure>';
    }).join('');
  }

  // 团队风采页：横幅 + 子导航 + 照片网格
  function renderGallery() {
    return banner() + '<section class="sec"><div class="wrap"><div class="life-grid">' + lifeGridHtml() + '</div></div></section>';
  }

  // 首页「代表性成果」的一张卡片：作者行（前 3 位，负责人加粗）、标题、可选的一句话说明、底部的期刊与「阅读原文」。
  // 补充信息来自 data.js 的 FEATURED_NOTES（按 DOI），img 与 summary 都可选。
  function featCardHtml(p, i) {
    var t = T().home, note = FEATURED_NOTES[p.doi] || {};
    var authors = (p.authors || []).slice(0, 3).map(function (a) { return authorHtml(a); }).join(', ');
    return '<a class="feat-card reveal" style="--d:' + (i * 0.06) + 's" href="https://doi.org/' + esc(p.doi) + '" target="_blank" rel="noopener">' +
      (note.img ? '<span class="feat-img"><img src="' + resource(note.img) + '" alt="" loading="lazy"></span>' : '') +
      '<span class="feat-year">' + p.year + '</span>' +
      (authors ? '<p class="feat-authors">' + authors + (p.authors.length > 3 ? ', ' + esc(t.featEtAl) : '') + '</p>' : '') +
      '<p class="feat-title">' + esc(p.title) + '</p>' +
      // 说明文字默认带「待负责人确认」占位标记；负责人确认后在 FEATURED_NOTES 里加 confirmed: true
      (note.summary && note.summary[lang] ? '<p class="feat-note">' + (note.confirmed ? esc(note.summary[lang]) : ph(note.summary[lang], t.featConfirm)) + '</p>' : '') +
      '<div class="feat-foot"><span class="venue-badge">' + esc(p.venue) + '</span>' +
        (p.detail ? '<span class="feat-detail">' + esc(p.detail) + '</span>' : '') +
        '<span class="feat-read">' + esc(t.featuredRead) + '</span></div>' +
    '</a>';
  }

  function renderHome() {
    var t = T().home;
    var feed = homeNewsHtml(t);
    // FEATURED_NOTES 里写了不在代表性成果中的 DOI，多半是抄错了
    Object.keys(FEATURED_NOTES).forEach(function (doi) {
      if (!FEATURED.some(function (p) { return p.doi === doi; })) throw new Error('FEATURED_NOTES 里的 DOI 不在首页代表性成果（FEATURED）中：' + doi);
    });
    var cards = RESEARCH.map(function (r, i) {
      return '<a class="r-card reveal" href="research.html#' + r.id + '" style="--d:' + (i * 0.07) + 's">' +
        '<span class="r-idx">' + ('0' + (i + 1)) + '</span>' +
        '<span class="r-icon">' + ICONS[r.icon] + '</span>' +
        '<h3>' + esc(r[lang].name) + '</h3>' +
        '<p>' + esc(r[lang].short) + '</p>' +
        '<span class="r-more">' + (lang === 'zh' ? '查看详情' : 'Details') + ICONS.arrow + '</span>' +
      '</a>';
    }).join('');
    var ornament =
      '<svg class="hero-orn" viewBox="0 0 400 400" aria-hidden="true" focusable="false">' +
        '<g fill="none" stroke="currentColor" stroke-width="1">' +
          '<circle cx="200" cy="200" r="150" opacity=".4"/>' +
          '<circle cx="200" cy="200" r="105" opacity=".55"/>' +
          '<circle cx="200" cy="200" r="58" opacity=".7"/>' +
          '<path d="M200 50v300M50 200h300" opacity=".3"/>' +
        '</g>' +
        '<g fill="currentColor">' +
          '<circle cx="200" cy="95" r="4"/><circle cx="305" cy="200" r="4"/>' +
          '<circle cx="200" cy="305" r="4"/><circle cx="95" cy="200" r="4"/>' +
          '<circle cx="274" cy="126" r="3"/><circle cx="126" cy="274" r="3"/>' +
        '</g>' +
      '</svg>';

    return '<div class="recruit-bar reveal"><div class="wrap recruit-inner">' +
        '<span class="recruit-dot"></span>' +
        '<span class="recruit-text">' + esc(t.recruitText) + '</span>' +
        '<a class="recruit-link" href="contact.html">' + esc(t.recruitBtn) + ' →</a>' +
      '</div></div>' +
      '<section class="hero hero-home">' + ornament + '<div class="wrap hero-inner">' +
        '<p class="hero-kicker reveal">' + esc(t.kicker) + '</p>' +
        '<h1 class="hero-title reveal">' + (lang === 'zh' ? esc(LAB.name.zh).replace('技术与装备', '<wbr>技术与装备') : esc(LAB.name.en)) + '</h1>' +
        '<p class="hero-en reveal" lang="' + (lang === 'zh' ? 'en' : 'zh-CN') + '">' + esc(LAB.name[lang === 'zh' ? 'en' : 'zh']) + '</p>' +
        '<p class="hero-tagline reveal">' + esc(t.tagline) + '</p>' +
        '<div class="hero-cta reveal">' +
          '<a class="btn btn-solid" href="' + FILES.about + '">' + esc(t.ctaAbout) + '</a>' +
          '<a class="btn btn-ghost" href="contact.html">' + esc(t.ctaJoin) + '</a>' +
        '</div>' +
      '</div>' +
      // 首屏底部的数据条：与首屏同一块底色，靠上方那条发丝线分开；数字与「关于我们」页出自同一个函数
      '<div class="wrap">' + siteStatsHtml('hero-numbers') + '</div></section>' +

      // 首屏之后的第一个内容区是「最新动态」轮播；一条动态都没有时整段不输出
      (feed ? '<section class="sec"><div class="wrap">' + feed + '</div></section>' : '') +

      '<section class="sec sec-alt"><div class="wrap">' +
        secHead(t.researchKicker, t.researchTitle, t.researchSub) +
        '<div class="r-grid">' + cards + '</div>' +
      '</div></section>' +

      '<section class="sec"><div class="wrap">' +
        secHead(t.featuredKicker, t.featuredTitle, t.featuredSub) +
        '<div class="feat-grid">' + FEATURED.map(featCardHtml).join('') + '</div>' +
      '</div></section>' +

      '<section class="sec sec-join"><div class="wrap"><div class="join-banner reveal">' +
        '<div><p class="join-kicker">' + esc(t.joinKicker) + '</p><h2>' + esc(t.joinTitle) + '</h2>' +
        '<p class="join-text">' + esc(t.joinText) + '</p></div>' +
        '<a class="btn btn-solid" href="contact.html">' + esc(t.joinBtn) + '</a>' +
      '</div></div></section>';
  }

  function renderResearch() {
    var t = T().research;
    var rows = RESEARCH.map(function (r, i) {
      var pubs = r.pubs.map(function (idx) {
        var p = PUBLICATIONS[idx];
        return '<li><a href="https://doi.org/' + esc(p.doi) + '" target="_blank" rel="noopener">' + esc(p.title) + '</a><span class="pub-detail"> — ' + esc(p.venue) + ', ' + p.year + '</span></li>';
      }).join('');
      return '<div class="dir-row reveal' + (i % 2 ? ' dir-rev' : '') + '" id="' + r.id + '">' +
        '<div class="dir-img ph-box">' +
          '<img src="' + resource(r.img) + '" alt="' + esc(r[lang].name) + '">' +
          '<span class="ph-chip ph-float">' + esc(t.phImg) + '</span>' +
        '</div>' +
        '<div class="dir-text">' +
          '<span class="dir-num">Direction ' + ('0' + (i + 1)) + '</span>' +
          '<h3>' + esc(r[lang].name) + '</h3>' +
          '<p>' + esc(r[lang].desc) + '</p>' +
          '<h4 class="rep-title">' + esc(t.repPubs) + '</h4>' +
          '<ul class="rep-pubs">' + pubs + '</ul>' +
        '</div>' +
      '</div>';
    }).join('');
    return banner() + '<section class="sec"><div class="wrap">' + rows + '</div></section>';
  }

  function text(value) { return typeof value === 'string' ? value : (value && (value[lang] || value.zh || value.en)) || ''; }

  function profileLinks(items, buttons) {
    return (items || []).map(function (link) {
      return '<a' + (buttons ? ' class="btn btn-mini"' : '') + ' href="' + resource(link.url) + '" target="_blank" rel="noopener noreferrer">' + esc(text(link.label)) + '</a>';
    }).join('');
  }

  function piPerson() {
    var t = T().team;
    return {
      name: { zh: SITE.zh.pi.name, en: SITE.en.pi.name }, photo: LAB.piPhoto, homepage: LAB.piSite,
      title: t.piTitle, bio: t.piIntro, keywords: t.piKeywords, email: LAB.piEmail,
      links: [{ label: 'Google Scholar', url: LAB.piScholar }, { label: 'ORCID ' + LAB.piOrcid, url: 'https://orcid.org/' + LAB.piOrcid }],
    };
  }

  function groupRole(group) { return (lang === 'en' && group.roleEn ? group.roleEn : group[lang]) || ''; }
  function memberRole(m) { return groupRole(TEAM.groups.find(function (g) { return g.key === m.group; }) || {}); }

  // 负责人及其他成员共用简介卡：名册只给站内入口，学术链接只在本人的详情页展开。
  function personCard(person, badge, detailPage) {
    var t = T().team;
    var primary = person.name.zh || text(person.name), alternate = person.name.en;
    var hasAlternate = alternate && alternate !== primary;
    var heading = detailPage ? 'h2' : 'h3';
    var actions = detailPage ? profileLinks(person.links, true) :
      '<a class="btn btn-mini" href="' + esc(person.homepage || memberFile(person.id)) + '" aria-label="' + esc(text(person.name) + ' · ' + t.piHome) + '">' + esc(t.piHome) + '</a>';
    if (person.email) actions += '<a class="btn btn-mini btn-ghost-mini" href="mailto:' + esc(person.email) + '">' + esc(t.piEmailLabel + ': ' + person.email) + '</a>';
    return '<article class="pi-card reveal' + (person.photo ? '' : ' no-photo') + '"' + (!detailPage && person.id ? ' id="' + esc(person.id) + '"' : '') + '>' +
        (person.photo ? '<div class="pi-photo-wrap"><img class="pi-photo" src="' + resource(person.photo) + '" alt="' + esc(primary + (hasAlternate ? ' / ' + alternate : '')) + '"><span class="pi-badge">' + esc(badge) + '</span></div>' : '') +
        '<div class="pi-info">' +
          '<' + heading + '>' + esc(primary) + (hasAlternate ? ' <span class="pi-en">' + esc(alternate) + '</span>' : '') + '</' + heading + '>' +
          '<p class="pi-title">' + esc(text(person.title) || badge) + '</p>' +
          (person.bio ? '<p class="pi-intro">' + esc(text(person.bio)) + '</p>' : '') +
          (person.keywords ? '<p class="pi-keywords">' + esc(text(person.keywords)) + '</p>' : '') +
          (actions ? '<p class="pi-links">' + actions + '</p>' : '') +
        '</div>' +
      '</article>';
  }

  function profileBanner(name, subtitle, rosterLink) {
    var t = T();
    return '<div class="page-banner"><div class="wrap">' +
        '<div class="crumb"><a href="index.html">' + esc(t.nav.home) + '</a><span>/</span>' +
          '<a href="' + esc(rosterLink) + '">' + esc(t.nav.team) + '</a><span>/</span><span>' + esc(name) + '</span></div>' +
        '<h1 class="reveal">' + esc(name) + '</h1><p class="banner-sub reveal">' + esc(subtitle) + '</p>' +
      '</div></div>';
  }

  // 个人页上的一个分区：衬线标题 + 左侧朱红竖线，负责人和成员共用
  // 个人页上的一个分区（负责人和成员共用）：紧凑级分区标题（kicker + 标题）+ 正文
  function profileBlock(kicker, title, body) {
    return '<div class="pi-block">' + secHead(kicker, title, '', true) + body + '</div>';
  }

  // 论文和专利只强调本人的完整署名；中英文页面都可能引用英文作者表。
  function memberDetailHtml(detail, key, name) {
    var value = text(detail);
    if (key !== 'journalArticles' && key !== 'conferencePapers' && key !== 'mastersThesis' && key !== 'patents') return esc(value);
    var names = [name.zh, name.en].filter(Boolean).map(function (n) {
      var literal = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return (/^\w/.test(n) ? '\\b' : '') + literal + (/\w$/.test(n) ? '\\b' : '');
    });
    if (!names.length) return esc(value);
    return value.split(new RegExp('(' + names.join('|') + ')', 'g')).map(function (part, i) {
      return i % 2 ? '<strong>' + esc(part) + '</strong>' : esc(part);
    }).join('');
  }

  // 仅成员的论文与专利按本人署名位次排序，不改名册原数组；同条件再比较日期。
  function sortedMemberRecords(items, key) {
    var papers = key === 'journalArticles';
    if (!papers && key !== 'patents') return items;
    return items.slice().sort(function (a, b) {
      var rank = (a.rank || Number.MAX_SAFE_INTEGER) - (b.rank || Number.MAX_SAFE_INTEGER);
      if (rank) return rank;
      if (papers) {
        var x = JOURNAL_METRICS[a.journal] || {}, y = JOURNAL_METRICS[b.journal] || {};
        var zone = (x.zone || 5) - (y.zone || 5);
        if (zone) return zone;
        var impact = (y.jif ?? -1) - (x.jif ?? -1);
        if (impact) return impact;
      }
      return (b.date || '').localeCompare(a.date || '');
    });
  }

  // 成员个人页：与负责人个人页同一骨架（横幅 → 简介卡 → 履历分区），只列出该成员填了内容的栏目
  function renderMember() {
    var m = member, sections = T().team.memberSections, role = memberRole(m);
    var blocks = Object.keys(sections).map(function (key) {
      if (!m[key] || !m[key].length) return '';
      var records = sortedMemberRecords(m[key], key), note = T().team.memberSortNotes[key];
      return profileBlock(T().kickers[key], sections[key], (note ? '<p class="pubs-note">' + esc(note) + '</p>' : '') +
        '<ul class="' + (key === 'patents' ? 'member-patents' : 'projects member-records') + '">' + records.map(function (item) {
          var sources = profileLinks(item.sources, false);
          return '<li class="reveal"><span class="proj-name">' + esc(text(item.title)) + '</span>' +
            (item.detail ? '<span class="proj-detail">' + memberDetailHtml(item.detail, key, m.name) + '</span>' : '') +
            (sources ? '<span class="member-links">' + sources + '</span>' : '') + '</li>';
        }).join('') + '</ul>');
    }).join('');
    return profileBanner(text(m.name), role + ' · ' + LAB.name[lang], FILES.team + '#' + m.id) +
      '<section class="sec"><div class="wrap">' + personCard(m, role, true) + '</div></section>' +
      (blocks ? '<section class="sec sec-alt pi-cv"><div class="wrap">' + blocks + '</div></section>' : '');
  }

  function renderTeam() {
    var t = T().team;
    var groups = TEAM.groups.map(function (g) {
      var members = TEAM.members.filter(function (m) { return m.group === g.key; });
      if (!members.length) return '';
      return '<section><h2 class="group-title reveal">' + esc(g[lang]) + '<span class="group-count">' + members.length +
        esc(members.length === 1 ? t.oneMember : t.members) + '</span></h2>' +
        '<div class="member-grid">' + members.map(function (m) { return '<div class="member-slot">' + personCard(m, groupRole(g), false) + '</div>'; }).join('') + '</div></section>';
    }).join('');
    return banner() + '<section class="sec"><div class="wrap">' + personCard(piPerson(), t.piLabel, false) + groups +
      // 团队风采是独立页面：名册之后留一行入口
      '<p class="team-more reveal"><a class="link-more" href="' + FILES.gallery + '">' + esc(t.seeLife) + '</a></p>' +
    '</div></section>';
  }

  // 成果页与负责人个人页共用的三个分区；论文区的筛选与 BibTeX 交互按 #pubs-toolbar / #pubs-body 绑定
  function papersSection() {
    var t = T().pubs;
    return '<section class="sec"><div class="wrap">' +
        secHead(T().kickers.publications, t.papersTitle) +
        '<p class="pubs-note reveal">' + esc(t.papersNote) + '</p>' +
        '<div id="pubs-toolbar">' + pubToolbarHtml() + '</div>' +
        '<div id="pubs-body">' + yearGroupsHtml() + '</div>' +
      '</div></section>';
  }

  function patentsSection() {
    var t = T().pubs;
    return '<section class="sec sec-alt"><div class="wrap">' +
        secHead(T().kickers.patents, t.patentsTitle) +
        patentTable('inv', t.inv, t.patentNo) +
        patentTable('util', t.util, t.patentNo) +
        patentTable('app', t.app, t.appNo) +
        patentTable('sw', t.sw, t.regNo) +
      '</div></section>';
  }

  function projectsSection() {
    var t = T().pubs;
    var projects = PROJECTS[lang].map(function (p) {
      return '<li class="reveal"><span class="proj-name">' + esc(p.name) + '</span><span class="proj-detail">' + esc(p.detail) + '</span></li>';
    }).join('');
    return '<section class="sec"><div class="wrap">' +
        secHead(T().kickers.projects, t.projectsTitle) +
        '<ul class="projects">' + projects + '</ul>' +
      '</div></section>';
  }

  function renderPubs() {
    return banner() + papersSection() + patentsSection() + projectsSection();
  }

  function renderPi() {
    var t = T(), tp = t.pi, tt = t.team;
    var head = '<div class="page-banner"><div class="wrap">' +
        '<div class="crumb"><a href="index.html">' + esc(t.nav.home) + '</a><span>/</span>' +
          '<a href="' + FILES.team + '">' + esc(t.nav.team) + '</a><span>/</span><span>' + esc(tp.name) + '</span></div>' +
        '<h1 class="reveal">' + esc(tp.name) + '</h1>' +
        '<p class="banner-sub reveal">' + esc(tt.piTitle) + ' · ' + esc(lang === 'zh' ? LAB.university + LAB.college.zh : LAB.college.en + ', ' + LAB.universityEn) + '</p>' +
      '</div></div>';

    // 简介卡与团队页、其他成员个人页是同一个模板；学术主页、邮箱等链接只在个人页出现
    var card = personCard(piPerson(), tt.piLabel, true);

    var m = PI_PROFILE.metrics;
    var metrics = '<div class="pi-metrics reveal">' +
        secHead(t.kickers.metrics, tp.metricsTitle, '', true) +
        '<div class="hero-stats">' + m.items.map(function (s) {
          return '<div class="stat"><span class="stat-num">' + esc(s.num) + '</span><span class="stat-label">' + esc(s[lang]) + '</span></div>';
        }).join('') + '</div>' +
        '<p class="pubs-note"><a href="' + esc(LAB.piScholar) + '" target="_blank" rel="noopener">' + esc(m.note[lang]) + '</a></p>' +
      '</div>';

    function timeline(items) {
      return '<div class="timeline">' + items.map(function (it) {
        var period = typeof it.period === 'string' ? it.period : it.period[lang];
        return '<div class="tl-item reveal"><span class="tl-dot"></span><div class="tl-card">' +
          '<div class="tl-meta"><span class="news-date">' + esc(period) + '</span></div>' +
          '<h4 class="tl-title">' + esc(it[lang]) + '</h4>' +
        '</div></div>';
      }).join('') + '</div>';
    }
    function list(items, text) {
      return '<ul class="projects">' + items.map(function (it) {
        return '<li class="reveal"><span class="proj-name">' + esc(text(it)) + '</span></li>';
      }).join('') + '</ul>';
    }
    var block = profileBlock;
    var byLang = function (it) { return it[lang]; };

    var k = t.kickers;
    var cv = block(k.cv, tp.experienceTitle,
        '<h3 class="pat-group reveal">' + esc(tp.eduTitle) + '</h3>' + timeline(PI_PROFILE.education) +
        '<h3 class="pat-group reveal">' + esc(tp.empTitle) + '</h3>' + timeline(PI_PROFILE.employment)) +
      (PI_PROFILE.teaching.length ? block(k.teaching, tp.teachingTitle, list(PI_PROFILE.teaching, byLang)) : '') +
      (PI_PROFILE.awards.length ? block(k.awards, tp.awardsTitle, list(PI_PROFILE.awards, byLang)) : '') +
      (PI_PROFILE.service.length ? block(k.service, tp.serviceTitle, list(PI_PROFILE.service, byLang)) : '') +
      (PI_PROFILE.reviewer.length ? block(k.review, tp.reviewTitle,
        '<p class="pubs-note reveal">' + esc(tp.reviewLead) + '</p>' + list(PI_PROFILE.reviewer, function (j) { return j; })) : '');

    return head +
      '<section class="sec"><div class="wrap">' + card + metrics + '</div></section>' +
      '<section class="sec sec-alt pi-cv"><div class="wrap">' + cv + '</div></section>' +
      papersSection() + patentsSection() + projectsSection();
  }

  function newsViewHtml(id) {
    return id ? '<span class="news-views" data-news-views="' + esc(id) + '" hidden></span>' : '';
  }

  function renderNews() {
    var t = T().news;
    function isPlaceholder(n) { return n.title.zh.startsWith('（占位）'); }
    var items = NEWS.map(function (n, i) {
      var placeholder = isPlaceholder(n);
      return '<div class="tl-item reveal" id="news-' + i + '">' +
        '<span class="tl-dot"></span>' +
        '<div class="tl-card' + (placeholder ? ' ph-card' : '') + '">' +
          '<div class="tl-meta"><span class="news-date">' + esc(n.date) + '</span>' +
          '<span class="news-tag tag-' + n.tag.en.toLowerCase().replace(/\s+/g, '-') + '">' + esc(n.tag[lang]) + '</span>' + newsViewHtml(n.id) + '</div>' +
          '<h3 class="tl-title">' + (placeholder ? ph(n.title[lang]) : esc(n.title[lang])) + '</h3>' +
          '<p class="tl-summary">' + esc(n.summary[lang]) + '</p>' +
          '<div class="tl-detail"><p>' + esc(n.detail[lang]) +
          (n.source ? ' <a class="link-more" href="' + esc(n.source) + '" target="_blank" rel="noopener noreferrer">' + esc(t.source) + ' ↗</a>' : '') + '</p>' +
          (n.photos && n.photos.length ? '<div class="tl-gallery">' + n.photos.map(function (photo) {
            var caption = esc(text(photo.caption));
            return '<figure><img src="' + resource(photo.img) + '" alt="' + caption + '" loading="lazy"><figcaption>' + caption + '</figcaption></figure>';
          }).join('') + '</div>' : '') + '</div>' +
          '<button class="tl-toggle" aria-expanded="false" type="button" data-i="' + i + '"><span class="tt-open">' + esc(t.expand) + ' ▾</span><span class="tt-close">' + esc(t.collapse) + ' ▴</span></button>' +
        '</div>' +
      '</div>';
    }).join('');
    return banner() + '<section class="sec"><div class="wrap">' +
      '<div class="timeline">' + items + '</div>' +
      (NEWS.every(isPlaceholder) ? '<p class="pubs-note">' + esc(t.empty) + '</p>' : '') +
    '</div></section>';
  }

  // 百度地图 URI 接口（免密钥）：打开后定位到校区并自动弹出标记点
  // 气泡地址去掉空格——百度会把「罗琴路 1 号」渲染成「罗琴路1+1号」
  function baiduMapUrl() {
    return 'https://api.map.baidu.com/marker?location=' + LAB.map.lat + ',' + LAB.map.lng +
      '&title=' + encodeURIComponent(lang === 'zh' ? LAB.map.poiZh : LAB.map.poiEn) +
      '&content=' + encodeURIComponent(LAB.map.addrZh.replace(/\s+/g, '')) +
      '&output=html&coord_type=bd09ll&src=' + encodeURIComponent(LAB.map.src);
  }

  function renderContact() {
    var t = T().contact;
    var poi = lang === 'zh' ? LAB.map.poiZh : LAB.map.poiEn;
    var shortAddr = lang === 'zh' ? LAB.map.addrZh : LAB.map.addrEn;
    // 地图通栏放在两列信息下方：内嵌地图需要足够宽度，标记点才不会被百度自带的推广浮层遮住
    return banner() + '<section class="sec"><div class="wrap">' +
      '<div class="contact-grid">' +
        '<div class="contact-col reveal">' +
          secHead(T().kickers.contact, t.infoTitle, '', true) +
          '<ul class="c-list">' +
            '<li><span class="c-icon">' + ICONS.mail + '</span><div><p class="c-label">' + esc(t.emailLab) + '</p><p><a href="mailto:' + LAB.labEmail + '">' + esc(LAB.labEmail) + '</a></p></div></li>' +
            '<li><span class="c-icon">' + ICONS.mail + '</span><div><p class="c-label">' + esc(t.emailPi) + '</p><p><a href="mailto:' + LAB.piEmail + '">' + esc(LAB.piEmail) + '</a></p></div></li>' +
            '<li><span class="c-icon">' + ICONS.phone + '</span><div><p class="c-label">' + esc(t.phoneLabel) + '</p><p>' + esc(LAB.phone) + '</p></div></li>' +
            '<li><span class="c-icon">' + ICONS.pin + '</span><div><p class="c-label">' + esc(t.addressLabel) + '</p><p>' + esc(LAB.address[lang]) + '</p></div></li>' +
          '</ul>' +
        '</div>' +
        '<div class="contact-col reveal">' +
          '<div class="admissions">' +
            '<h3>' + esc(t.admissionsTitle) + '</h3>' +
            '<p>' + esc(t.admissionsText) + '</p>' +
            '<a class="btn btn-solid" href="mailto:' + LAB.piEmail + '">' + esc(t.admissionsBtn) + '</a>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="visit-block reveal">' +
        secHead(T().kickers.visit, t.visitTitle, '', true) +
        '<figure class="map-card">' +
          '<div class="map-frame-wrap">' +
            // 宽屏：内嵌百度地图作预览（不可交互，点击由下方的 .map-link 接管）
            '<iframe class="map-frame" data-src="' + esc(baiduMapUrl()) + '" title="' + esc(t.mapSource) + ' · ' + esc(poi) + '" loading="lazy" tabindex="-1"></iframe>' +
            '<span class="map-hint">' + esc(t.mapLoading) + '</span>' +
            // 窄屏：不加载地图，显示地址面板（见样式中的 900px 断点）
            '<div class="map-static">' +
              '<span class="map-static-pin">' + ICONS.pin + '</span>' +
              '<span class="map-static-text">' + esc(t.mapTap) + '</span>' +
            '</div>' +
          '</div>' +
          '<figcaption class="map-caption">' +
            '<span class="map-pin">' + ICONS.pin + '</span>' +
            '<span class="map-caption-text"><strong>' + esc(poi) + '</strong><span>' + esc(shortAddr) + '</span></span>' +
            '<span class="map-cta">' + esc(t.mapOpen) + ICONS.arrow + '</span>' +
          '</figcaption>' +
          '<a class="map-link" href="' + esc(baiduMapUrl()) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(t.mapAria) + '"></a>' +
        '</figure>' +
      '</div>' +
    '</div></section>';
  }

  // 404 页：服务器会把它套在任意错误路径上返回，地址栏停在错误路径。
  // 页内一律写相对地址，由构建时写入的 <base> 解析到站点根（英文页解析到 en/）。
  function renderNotFound() {
    var t = T().notFound;
    return '<section class="sec nf"><div class="wrap">' +
        '<p class="nf-code reveal" aria-hidden="true">' + esc(t.code) + '</p>' +
        '<h1 class="nf-title reveal" style="--d:.05s">' + esc(t.title) + '</h1>' +
        '<p class="nf-alt reveal" style="--d:.1s" lang="' + (lang === 'zh' ? 'en' : 'zh-CN') + '">' + esc(t.altTitle) + '</p>' +
        '<p class="nf-text reveal" style="--d:.15s">' + esc(t.text) + '</p>' +
        '<div class="hero-cta nf-cta reveal" style="--d:.2s">' +
          '<a class="btn btn-solid" href="index.html" lang="' + t.homeLang + '" hreflang="' + t.homeLang + '">' + esc(t.home) + '</a>' +
          '<a class="btn btn-ghost" href="' + (lang === 'zh' ? 'en/' : '../') + 'index.html" lang="' + t.otherLang + '" hreflang="' + t.otherLang + '">' + esc(t.other) + '</a>' +
        '</div>' +
      '</div></section>';
  }

  var RENDERERS = { home: renderHome, about: renderAbout, research: renderResearch, team: renderTeam, gallery: renderGallery, pubs: renderPubs, resources: renderResources, news: renderNews, contact: renderContact, pi: renderPi, member: renderMember, notFound: renderNotFound };

  // ---------------- 渲染入口 ----------------

  function pageTitle() {
    var name = page === 'pi' ? T().pi.name : page === 'member' ? text(member.name) : page === 'notFound' ? T().notFound.title : T().titles[page];
    return (page === 'home' ? '' : name + ' · ') + LAB.name[lang] + ' · ' + (lang === 'zh' ? LAB.university : LAB.universityEn);
  }

  function meta() {
    return member ? { name: text(member.name), role: memberRole(member), bio: text(member.bio) } : null;
  }

  function render() {
    return { nav: navHtml(), main: RENDERERS[page](), footer: footerHtml(), title: pageTitle() };
  }

  // ---- 首页轮播的浏览器增强：自动播放、圆点、方向键、暂停按钮 ----
  // 滚动与吸附交给 CSS，所以没有脚本时轨道照样可以左右滑动，这里不改 HTML 结构。
  function initNewsCarousel(box) {
    var track = box.querySelector('.news-track');
    var slides = Array.prototype.slice.call(track.children);
    var dots = Array.prototype.slice.call(box.querySelectorAll('.news-dot'));
    var toggle = box.querySelector('.news-toggle');
    var total = slides.length;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var index = 0, timer = 0, frame = 0, settle = 0, pending = false, userPaused = false;
    // 悬停、键盘焦点、手指按住、页面不可见、滚出视口时暂停；恢复后重新计时 6 秒
    var hold = { hover: false, focus: false, touch: false, hidden: false, view: false };

    // 用户按过「暂停」，或系统开启「减少动态效果」时，不自动播放（按钮仍可手动开始）
    function wanted() { return !userPaused && !reduced.matches && total > 1; }
    function running() {
      return wanted() && !hold.hover && !hold.focus && !hold.touch && !hold.hidden && !hold.view;
    }
    function schedule() {
      clearTimeout(timer);
      if (running()) timer = setTimeout(function () { goTo(index + 1, true); }, 6000);
    }
    function renderToggle() {
      var on = wanted();
      toggle.dataset.state = on ? 'playing' : 'paused';
      toggle.setAttribute('aria-label', on ? T().news.pause : T().news.play);
    }
    function setIndex(i) {
      index = i;
      dots.forEach(function (d, k) {
        if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
    }
    function nearest() { return Math.max(0, Math.min(total - 1, Math.round(track.scrollLeft / track.clientWidth))); }
    // animate 为假、或系统要求减少动效时直接跳转，不做平滑滚动
    function goTo(i, animate) {
      setIndex(((i % total) + total) % total);
      pending = animate && !reduced.matches;
      track.scrollTo({ left: index * track.clientWidth, behavior: pending ? 'smooth' : 'auto' });
      schedule();
    }
    function sync() { if (!pending) setIndex(nearest()); }
    // 触屏、触控板、滚轮手动滑动时圆点跟随实际位置；程序触发的平滑滚动约 150ms 不再滚动后才算到位
    track.addEventListener('scroll', function () {
      clearTimeout(settle);
      settle = setTimeout(function () { pending = false; sync(); }, 150);
      if (frame) return;
      frame = requestAnimationFrame(function () { frame = 0; sync(); });
    }, { passive: true });

    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hold.hover = true; schedule(); } });
    box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hold.hover = false; schedule(); } });
    // 键盘把焦点移进轮播时暂停。鼠标点击产生的焦点不算：否则点「播放」后焦点留在按钮上，不会开始播放
    box.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) { hold.focus = true; schedule(); } });
    box.addEventListener('focusout', function (e) { if (!box.contains(e.relatedTarget)) { hold.focus = false; schedule(); } });
    // 手指按在轮播上（正在滑动）时不切换
    box.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { hold.touch = true; schedule(); } });
    function release() { if (hold.touch) { hold.touch = false; schedule(); } }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);

    // 焦点在轮播内（幻灯片、圆点或按钮上）时，左右方向键切换
    box.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault();
      goTo(index + (e.key === 'ArrowRight' ? 1 : -1), true);
    });
    box.querySelector('.news-dots').addEventListener('click', function (e) {
      var b = e.target.closest('.news-dot');
      if (b) goTo(+b.dataset.i, true);
    });
    toggle.addEventListener('click', function () { userPaused = wanted(); renderToggle(); schedule(); });

    function onVisibility() { hold.hidden = document.hidden; schedule(); }
    document.addEventListener('visibilitychange', onVisibility);
    // 轮播滚出视口时不切换，回到视口后从当前这张重新计时
    if (typeof window.IntersectionObserver === 'function') {
      new window.IntersectionObserver(function (entries) {
        entries.forEach(function (en) { hold.view = !en.isIntersecting; schedule(); });
      }, { threshold: 0.5 }).observe(box);
    }
    function onMotion() { renderToggle(); schedule(); }
    if (reduced.addEventListener) reduced.addEventListener('change', onMotion); else reduced.addListener(onMotion);
    // 窗口宽度变化后，每张的宽度变了：把当前这张重新对齐到起点
    window.addEventListener('resize', function () { track.scrollTo({ left: index * track.clientWidth, behavior: 'auto' }); });

    renderToggle();
    schedule();
  }

  // 滚到锚点目标（新闻条目、照片、论文）。目标直接显示，不播入场位移：
  // 位移起始时的 10px 会被算进滚动目标，条目就会停得偏高。
  function revealTarget(el) {
    el.classList.add('on');
    el.classList.add('target');
    el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  // 从首页轮播点进来（news.html#news-<序号>）：展开对应条目并滚动过去
  var recordedViews = new Set();
  function requestNewsViews(el, record) {
    if (!el || window.location.protocol !== 'https:') return;
    var id = el.dataset.newsViews;
    var storageKey = 'lab-news-views:' + id;
    var seen = recordedViews.has(id);
    try { seen = seen || sessionStorage.getItem(storageKey) === '1'; } catch (_) {}
    if (record && seen) return;
    if (record) recordedViews.add(id);
    var url = 'https://lab-news-counter.1557243909.workers.dev/views?id=' + encodeURIComponent(id);
    fetch(url, { method: record ? 'POST' : 'GET' }).then(function (response) {
      if (!response.ok) throw new Error('News counter unavailable');
      return response.json();
    }).then(function (data) {
      if (!Number.isSafeInteger(data.count) || data.count < 0) throw new Error('Invalid count');
      var count = Math.max(data.count, Number(el.dataset.count) || 0);
      el.dataset.count = String(count);
      el.textContent = lang === 'zh' ? '浏览次数：' + count : count + (count === 1 ? ' view' : ' views');
      el.hidden = false;
      if (record) {
        try { sessionStorage.setItem(storageKey, '1'); } catch (_) {}
      }
    }).catch(function () {
      if (record) recordedViews.delete(id);
    });
  }

  function openNewsFromHash() {
    var m = /^#news-(\d+)$/.exec(window.location.hash);
    var item = m && document.getElementById('news-' + m[1]);
    var btn = item && item.querySelector('.tl-toggle');
    if (!btn) return;
    item.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    requestNewsViews(item.querySelector('[data-news-views]'), true);
    revealTarget(item);
  }

  function mount() {
    var main = document.getElementById('page');
    var nav = document.getElementById('site-nav');
    var footer = document.getElementById('site-footer');
    // 仅补齐旧的空壳页面；构建生成的节点保持原样。
    if (!main.firstElementChild) {
      main.innerHTML = RENDERERS[page]();
      document.title = pageTitle();
    }
    if (!nav.firstElementChild) nav.innerHTML = navHtml();
    if (!footer.firstElementChild) footer.innerHTML = footerHtml();

    var io = typeof window.IntersectionObserver === 'function' ? new window.IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1 }) : null;
    function initReveal(root) {
      root.querySelectorAll('.reveal').forEach(function (el) {
        if (io) io.observe(el); else el.classList.add('on');
      });
    }

    // 论文筛选区（仅成果页）
    var toolbar = document.getElementById('pubs-toolbar');
    // 按当前筛选重画论文列表，并同步筛选条上选中的项
    var applyPubFilter = null;
    if (toolbar) {
      var results = document.getElementById('pubs-body');
      applyPubFilter = function () {
        toolbar.querySelectorAll('button.chip').forEach(function (chip) {
          chip.classList.toggle('on', chip.dataset.y === pubFilter.year || chip.dataset.d === pubFilter.dir);
        });
        if (io) results.querySelectorAll('.reveal:not(.on)').forEach(function (el) { io.unobserve(el); });
        results.innerHTML = yearGroupsHtml();
        initReveal(results);
      };
      toolbar.addEventListener('click', function (e) {
        var b = e.target.closest('button.chip');
        if (!b) return;
        if (b.dataset.y) pubFilter.year = b.dataset.y;
        if (b.dataset.d) pubFilter.dir = b.dataset.d;
        applyPubFilter();
      });
      results.addEventListener('click', function (e) {
        var b = e.target.closest('button.pub-copy');
        if (!b) return;
        copyBib(b, bibtexOf(PUBLICATIONS[+b.dataset.i]));
      });
    }
    // 开放资源页卡片的「引用」按钮：复制相关论文的 BibTeX（多篇时依次复制）
    document.querySelectorAll('.res-card').forEach(function (card) {
      card.addEventListener('click', function (e) {
        var b = e.target.closest('button.pub-copy');
        if (!b) return;
        var r = RESOURCES[+b.dataset.res];
        var entries = (r.papers || []).map(function (doi) { var p = paperOf(doi); return p ? bibtexOf(p) : ''; }).filter(Boolean);
        if (entries.length) copyBib(b, entries.join('\n\n'));
      });
    });

    // 预渲染时不请求地图；先监听 load 再给宽屏 iframe 赋 src。
    document.querySelectorAll('.map-frame').forEach(function (f) {
      var narrow = window.matchMedia('(max-width: 900px)');
      f.addEventListener('load', function () {
        if (!f.hasAttribute('src') || (f.contentDocument && f.contentDocument.URL === 'about:blank')) return;
        f.classList.add('loaded');
        f.parentNode.classList.add('is-loaded');
      });
      function loadOnDesktop() {
        if (!narrow.matches && !f.hasAttribute('src')) f.src = f.dataset.src;
      }
      if (narrow.addEventListener) narrow.addEventListener('change', loadOnDesktop);
      else narrow.addListener(loadOnDesktop);
      loadOnDesktop();
    });

    document.querySelectorAll('[data-news-views]').forEach(function (el) { requestNewsViews(el, false); });
    // 新闻展开/收起
    document.querySelectorAll('.tl-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = document.getElementById('news-' + btn.dataset.i);
        var open = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) requestNewsViews(item.querySelector('[data-news-views]'), true);
      });
    });
    // 从首页轮播带着锚点进来：展开对应条目并滚动过去
    openNewsFromHash();
    window.addEventListener('hashchange', openNewsFromHash);

    // 带着锚点打开时滚到对应目标并短暂高亮：团队风采页的照片（#life-<序号>）、成果页的论文（#pub-…）、
    // 开放资源页的资源卡片（#res-<id>）。不限定页面，按 id 找得到就处理。
    // 论文如果被当前的年份、方向筛选滤掉了，先把筛选重置为「全部」。
    function revealFromHash() {
      var id = window.location.hash.slice(1);
      if (!/^(?:life-\d+|pub-[\w.-]+|res-[a-z0-9-]+)$/.test(id)) return;
      if (applyPubFilter && id.indexOf('pub-') === 0 && (pubFilter.year !== 'all' || pubFilter.dir !== 'all')) {
        pubFilter.year = 'all';
        pubFilter.dir = 'all';
        applyPubFilter();
      }
      var el = document.getElementById(id);
      if (!el) return;
      revealTarget(el);
      // 高亮约 2 秒后撤掉（样式里的淡出动画长 2 秒；减少动效时高亮停住，靠这里撤掉）
      el.classList.add('flash');
      setTimeout(function () { el.classList.remove('flash'); }, 2200);
    }
    revealFromHash();
    window.addEventListener('hashchange', revealFromHash);

    // 首页「最新动态」轮播
    var carousel = document.querySelector('.news-carousel');
    if (carousel) initNewsCarousel(carousel);

    // 移动端汉堡菜单
    var burger = document.getElementById('btn-burger');
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('#nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('nav-open'); burger.setAttribute('aria-expanded', 'false'); });
    });

    // 顶栏下拉菜单：面板由样式在悬停 / 聚焦到这一组时展开（:hover / :focus-within）。脚本只做两件事：
    // 把展开状态同步到父项的 aria-expanded；按 Esc 时收起面板并把焦点交回父项。
    // 汉堡菜单（窄屏）里子项始终平铺在父项下面，这时 aria-expanded 固定为 true。
    var navNarrow = window.matchMedia('(max-width: 1099px)');
    document.querySelectorAll('.nav-item.has-menu').forEach(function (item) {
      var parent = item.querySelector('.nav-parent');
      var dismissed = false;   // 按过 Esc：鼠标还停在这一组里、或焦点还在父项上时保持收起
      function sync() {
        var open = navNarrow.matches || (!dismissed && item.matches(':hover, :focus-within'));
        item.classList.toggle('nav-closed', dismissed && !navNarrow.matches);
        parent.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      ['pointerenter', 'pointerleave', 'focusin', 'focusout'].forEach(function (type) { item.addEventListener(type, sync); });
      // 鼠标移开这一组、或焦点离开这一组之后，下次再进来照常展开
      item.addEventListener('pointerleave', function () { dismissed = false; });
      item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) dismissed = false; });
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { dismissed = true; parent.focus(); sync(); }
        // 收起后按 Tab 或 ↓ 重新展开，焦点才能落到第一个子项
        else if (dismissed && (e.key === 'Tab' || e.key === 'ArrowDown')) { dismissed = false; sync(); }
      });
      if (navNarrow.addEventListener) navNarrow.addEventListener('change', sync); else navNarrow.addListener(sync);
      sync();
    });

    // 回到顶部
    var top = document.getElementById('btn-top');
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    function onScrollTop() { top.classList.toggle('show', window.scrollY > 600); }
    onScrollTop();
    window.addEventListener('scroll', onScrollTop, { passive: true });

    initReveal(document);
    document.documentElement.classList.add('js');
  }

  // 「BibTeX / 引用」按钮共用：复制题录，按钮文字短暂变成「已复制」
  function copyBib(button, bib) {
    var done = function () {
      var span = button.querySelector('span');
      var old = span.textContent;
      span.textContent = T().pubs.copied;
      button.classList.add('ok');
      setTimeout(function () { span.textContent = old; button.classList.remove('ok'); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(bib).then(done).catch(function () { fallbackCopy(bib); done(); });
    } else { fallbackCopy(bib); done(); }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    ta.remove();
  }

  return { render: render, mount: mount, meta: meta, feedItems: feedItems, validateResources: validateResources };
});
