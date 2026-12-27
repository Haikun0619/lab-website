import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createContext, runInContext } from 'node:vm';

const root = new URL('./', import.meta.url);
const preview = 'http://127.0.0.1:8792/lab-website/';
const site = new URL(process.env.SITE_URL || preview);
if (!['http:', 'https:'].includes(site.protocol) || site.search || site.hash || site.username || site.password) {
  throw new Error('SITE_URL 必须是站点根目录的 HTTP(S) 地址，不含查询参数、片段或凭据。');
}
if (!site.pathname.endsWith('/')) site.pathname += '/';

const pages = [
  ['home', 'index.html', '广东海洋大学机械与能源工程学院实验室：计算机视觉、人工智能、智慧农业与精准畜牧业研究。', 'A research lab at Guangdong Ocean University studying computer vision, artificial intelligence, smart agriculture and precision livestock farming.'],
  ['about', 'about.html', '关于我们 — 华南特色智慧农业技术与装备研究实验室的简介、依托单位与研究概况。', 'About the lab — overview, host institution and research profile.'],
  ['research', 'research.html', '研究方向 — 计算机视觉检测、人工智能应用、智慧农业、精准畜牧业', 'Explore four research directions in computer vision, AI, smart agriculture and precision livestock farming, with representative publications.'],
  ['team', 'team.html', '团队成员 — 实验室成员的个人简介、研究方向与成果。', 'Meet the lab members and explore their research interests and work.'],
  ['gallery', 'gallery.html', '团队风采 — 实验室场景、实验基地与团队活动', 'Team life — lab scenes, experiment sites and team activities'],
  ['pubs', 'publications.html', '科研成果 — 论文、专利与软件著作权、科研项目', 'Browse journal and conference papers by year, patents, software copyrights and research projects.'],
  ['resources', 'resources.html', '开放资源 — 实验室公开的数据集、代码与模型、工具软件及使用说明', 'Open datasets, code, models and tools released by the lab, with licensing and citation guidance.'],
  ['news', 'news.html', '新闻动态 — 论文发表、竞赛获奖、学术交流与团队活动', 'News from the lab: publications, awards, academic exchanges and team activities.'],
  ['contact', 'contact.html', '联系我们 — 通讯地址、邮箱与招生信息', 'Contact the lab, find the Yangjiang campus address and learn about opportunities for prospective students.'],
  ['pi', 'pi.html', '郑海坤，广东海洋大学机械与能源工程学院副教授、实验室负责人：教育与工作经历、主讲课程、论文、专利与科研项目。', 'Haikun Zheng, Associate Professor at Guangdong Ocean University and head of the lab: education, employment, teaching, publications, patents and research projects.', 'profile'],
  // 404 页不进导航：由服务器在任意不存在的路径上返回（是否生效取决于托管平台配置，见 REPLACE-CHECKLIST.md 第 10 节）
  ['notFound', '404.html', '您访问的页面不存在。', "The page you're looking for doesn't exist."],
];

// 与浏览器按相同顺序加载两个本地脚本；不用复制模板，也不用改写 data.js 的顶层 const。
const context = createContext({ module: { exports: {} } });
const versions = {};
for (const path of ['css/style.css', 'js/data.js', 'js/i18n.js']) {
  const file = new URL(path, root);
  const bytes = readFileSync(file);
  versions[path] = createHash('sha256').update(bytes).digest('hex').slice(0, 12);
  if (path.endsWith('.js')) runInContext(bytes.toString('utf8'), context, { filename: fileURLToPath(file) });
}
const { renderPage, memberFile, memberIds, memberMeta, feedItems, validateResources } = context.module.exports;

// 名册里的每位成员自动生成个人页（member-<id>.html，中英各一份），与负责人个人页同一套模板。
const rosterIds = memberIds();
if (new Set(rosterIds).size !== rosterIds.length) throw new Error('TEAM.members 里有重复的 id：' + rosterIds.join(', '));
function memberDescription(id, lang) {
  const meta = memberMeta(id, lang);
  const head = lang === 'zh' ? `${meta.name}，${meta.role}` : `${meta.name}, ${meta.role}`;
  return meta.bio ? (lang === 'zh' ? `${head}：${meta.bio}` : `${head}. ${meta.bio}`) : head;
}
const memberPages = rosterIds.map(id => ['member', memberFile(id), memberDescription(id, 'zh'), memberDescription(id, 'en'), 'profile', id]);

// 开放资源：每条资源的字段写错都在这里拦下，一次列出全部问题（第几条、哪个字段）。
// 放在渲染和写文件之前：写错时直接报错退出，磁盘上仍是上一次构建的页面。
const resourceIssues = validateResources(path => existsSync(new URL(path, root)));
if (resourceIssues.length) {
  throw new Error('RESOURCES（js/data.js）有问题，请逐条修正：\n' + resourceIssues.map(issue => '  - ' + issue).join('\n'));
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function documentHtml([page, file, zhDescription, enDescription, ogType = 'website', memberId], lang) {
  const english = lang === 'en';
  const prefix = english ? '../' : '';
  const locale = english ? 'en' : 'zh-CN';
  const notFound = page === 'notFound';
  const { nav, main, footer, title } = renderPage(page, lang, memberId);
  const description = escapeHtml(english ? enDescription : zhDescription);
  const absolute = path => escapeHtml(new URL(path, site).href);
  const asset = path => `${prefix}${path}?v=${versions[path]}`;
  const canonical = absolute((english ? 'en/' : '') + file);
  // 404 页由服务器套在任意错误路径上返回，地址栏停在错误路径，页内的相对地址不能按它解析。
  // 用 <base> 把样式、Logo、脚本和链接全部固定到站点根（英文页固定到 en/）；site 带子目录也成立。
  // 这依赖 SITE_URL：未设置时指向本地预览地址，上线前必须用正式地址重新构建。
  const base = notFound ? `  <base href="${absolute(english ? 'en/' : '')}">\n` : '';
  // 错误页不收录，也不声明 canonical / hreflang
  const robots = notFound ? '  <meta name="robots" content="noindex">\n' : '';
  const alternates = notFound ? '' : `  <meta property="og:url" content="${canonical}">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="zh-CN" href="${absolute(file)}">
  <link rel="alternate" hreflang="en" href="${absolute('en/' + file)}">
  <link rel="alternate" hreflang="x-default" href="${absolute(file)}">
`;
  return `<!DOCTYPE html>
<!-- 由 build.mjs 生成，请勿直接修改此文件。 -->
<html lang="${locale}">
<head>
  <meta charset="UTF-8">
${base}  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${description}">
${robots}  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="${ogType}">
  <meta property="og:image" content="${absolute('images/share-logo.png')}">
${alternates}  <link rel="icon" href="${prefix}images/logo.svg">
  <link rel="stylesheet" href="${asset('css/style.css')}">
</head>
<body data-page="${page}"${memberId ? ` data-member="${memberId}"` : ''}>
  <header class="navbar" id="site-nav">${nav}</header>
  <main id="page">${main}</main>
  <footer class="footer" id="site-footer">${footer}</footer>
  <script src="${asset('js/data.js')}"></script>
  <script src="${asset('js/i18n.js')}"></script>
</body>
</html>
`;
}

// 先渲染全部页面；模板报错时，不留下只更新一半的双语站点。
const output = [];
for (const lang of ['zh', 'en']) {
  for (const page of [...pages, ...memberPages]) output.push([(lang === 'en' ? 'en/' : '') + page[1], documentHtml(page, lang)]);
}

// 锚点要能点到：同一页里不能有重复的 id。
for (const [file, html] of output) {
  const seen = new Set();
  for (const m of html.matchAll(/\sid="([^"]+)"/g)) {
    if (seen.has(m[1])) throw new Error(`${file} 里有重复的 id：${m[1]}`);
    seen.add(m[1]);
  }
}
// 首页「最新动态」轮播的每一条都要能点到一个真实存在的位置：图片文件在，目标页面已生成，锚点在该页里确实有对应的 id。
const built = new Map(output);
for (const lang of ['zh', 'en']) {
  feedItems(lang).forEach((item, i) => {
    const [file, anchor] = item.href.split('#');
    const where = `${lang === 'zh' ? '中文' : '英文'}首页「最新动态」第 ${i + 1} 条（${item.href}）`;
    if (!existsSync(new URL(item.img, root))) throw new Error(`${where}：图片文件不存在 ${item.img}`);
    const html = built.get((lang === 'en' ? 'en/' : '') + file);
    if (!html) throw new Error(`${where}：目标页面没有生成`);
    if (anchor && !html.includes(`id="${anchor}"`)) throw new Error(`${where}：目标页面上没有这个锚点`);
  });
}
// 生成页面里引用的站内图片都必须存在（首页照片、成果卡片缩略图、资源图片等）。
for (const [file, html] of output) {
  for (const m of html.matchAll(/ src="((?:\.\.\/)?images\/[^"?]+)(?:\?[^"]*)?"/g)) {
    const path = m[1].replace(/^\.\.\//, '');
    if (!existsSync(new URL(path, root))) throw new Error(`${file} 引用的图片不存在：${path}`);
  }
}
// 以上检查都通过后才写文件。
mkdirSync(new URL('en/', root), { recursive: true });
for (const [file, html] of output) writeFileSync(new URL(file, root), html);

// 名册里已经删掉的成员：连同上次构建生成的个人页一起清掉，避免留下失效页面。
const generated = new Set(output.map(([file]) => file));
for (const dir of ['', 'en/']) {
  for (const name of readdirSync(new URL(dir || '.', root))) {
    if (/^member-[a-z0-9-]+\.html$/.test(name) && !generated.has(dir + name)) {
      unlinkSync(new URL(dir + name, root));
      console.log(`已移除不在名册中的成员页：${dir}${name}`);
    }
  }
}
console.log(`已生成 ${output.length} 个页面，其中 ${memberPages.length * 2} 个是 ${rosterIds.length} 位成员的个人页；站点根地址：${site.href}`);
if (!process.env.SITE_URL) console.warn('当前为本地预览。部署前请设置 SITE_URL 为正式站点地址（含部署子目录），再运行 node build.mjs；404 页的样式、Logo 和返回首页链接同样依赖它。');
