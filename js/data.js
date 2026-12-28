// ============================================================
// 实验室网站双语数据文件
// 【占位约定】凡「」（中文）或 (Placeholder)（英文）标记的内容均为占位，
// 待替换的文本在页面上带橙色虚线下划线 + 「占位」小标签。
// 替换指引见 REPLACE-CHECKLIST.md
// 创建：2026-10-24
// ============================================================

// ---- 与语言无关的站点信息 ----
const LAB = {
  name: {
    zh: '华南特色智慧农业技术与装备研究实验室',
    en: 'Research Laboratory for Smart Technologies and Equipment in South China’s Specialty Agriculture',
  },
  logo: 'images/logo.svg',
  university: '广东海洋大学',
  universityEn: 'Guangdong Ocean University',
  college: {
    zh: '机械与能源工程学院（阳江校区）',
    en: 'College of Mechanical and Energy Engineering (Yangjiang Campus)',
  },
  // 负责人个人页（站内页面，同语言目录下的相对地址）
  piSite: 'pi.html',
  piPhoto: 'images/pi-photo.png',
  piEmail: 'haikun_zheng@163.com',
  piScholar: 'https://scholar.google.com/citations?user=vJF_7NgAAAAJ',
  piOrcid: '0000-0002-3383-1877',
  labEmail: 'lab@example.edu.cn',        // 【占位】实验室公共邮箱
  phone: '+86 0662-XXX XXXX',            // 【占位】办公室电话
  address: {
    zh: '广东省阳江市江城区罗琴路 1 号 广东海洋大学（阳江校区）机械与能源工程学院',
    en: 'College of Mechanical and Energy Engineering, Guangdong Ocean University (Yangjiang Campus), No. 1 Luoqin Road, Jiangcheng District, Yangjiang, Guangdong, China',
  },
  // 校区位置 —— 百度地图 BD-09 坐标，用于联系页内嵌地图与「在百度地图中打开」链接
  // 来源：百度地图地点库「广东海洋大学(阳江校区)」（uid ccab186b089b781441d63ef6），
  // 并与 OpenStreetMap 数据交叉核对，两条换算路径相差 14 米（2026-11-24）
  map: {
    lat: 21.884614,
    lng: 111.833397,
    poiZh: '广东海洋大学（阳江校区）',
    poiEn: 'Guangdong Ocean University (Yangjiang Campus)',
    addrZh: '广东省阳江市江城区罗琴路 1 号',
    addrEn: 'No. 1 Luoqin Road, Jiangcheng District, Yangjiang, Guangdong',
    src: 'webapp.gdou-jnxy-lab',   // 百度地图 URI 接口的来源标识（仅用于统计，无需密钥）
  },
  // 草稿开关：true 时页脚显示「本站含占位内容」小章。正式上线前改为 false 并重新构建。
  draft: true,
};

// ---- 顶部导航的结构 ----
// 数组里的每一项是顶栏上的一个栏目，按书写顺序排列：
//   'home'            普通栏目：页面键，文案取 SITE.*.nav 里的同名键，链接到这个页面
//   { key, children } 带下拉菜单的父项：父项本身链接到 key 这个页面，文字取 nav.<key>Group；
//                     children 依次是下拉里的页面，每项的文字取 nav.<页面键>
// 页面键必须是 js/i18n.js 的 FILES 里已有的页面；写错或重复时构建会报错并指出是第几项。
// 增删下拉子项：在 children 里增删页面键，并在 SITE.zh.nav / SITE.en.nav 里补上对应文字即可；
// 父项所在组的页面在横幅下方会自动出现一条子导航（实验室简介 · 团队成员 · 团队风采）。
// 页脚「快速链接」不走这里，由 i18n.js 的 PAGES 平铺列出全部页面。
const NAV = [
  'home',
  { key: 'about', children: ['about', 'team', 'gallery'] },
  'research',
  'pubs',
  'resources',
  'news',
  'contact',
];

// ---- 各页面导航 / 标题 / 文案（zh / en 对称） ----
const SITE = {
  zh: {
    // nav 里的键是页面键。aboutGroup 是「关于我们」下拉父项的文字；about、team、gallery 是下拉里三个子项的文字
    nav: { home: '首页', research: '研究方向', team: '团队成员', pubs: '科研成果', resources: '开放资源', news: '新闻动态', contact: '联系我们', badge: '招生中', aboutGroup: '关于我们', about: '实验室简介', gallery: '团队风采' },
    toggleTo: 'EN',
    subtitles: {
      home: '', about: '实验室简介与概况', research: '面向智慧农业与精准畜牧业的交叉研究', team: '一支年轻而富有活力的研究团队',
      gallery: '实验室场景、实验基地与团队活动',
      pubs: '论文 · 专利 · 项目', resources: '数据集 · 代码 · 工具', news: '实验室最新动态与活动', contact: '欢迎来访、合作与加入',
    },
    // 分区标题上方的小字 kicker：等宽大写英文，中英文页面都用英文。键对应各分区
    kickers: {
      publications: 'Publications', patents: 'Patents', projects: 'Projects',
      metrics: 'Metrics', cv: 'Curriculum Vitae', teaching: 'Teaching', awards: 'Awards', service: 'Service', review: 'Peer Review',
      contact: 'Contact', visit: 'Visit', explore: 'Explore',
      journalArticles: 'Publications', conferencePapers: 'Conferences', ledProjects: 'Projects Led', joinedProjects: 'Projects', mastersThesis: 'Thesis', softwareCopyrights: 'Software Copyrights',
      teamLife: 'Team life', datasets: 'Datasets', code: 'Code & Models', tools: 'Tools', usage: 'Guidelines',
    },
    // 「关于我们」页（about.html）：简介两段 + 概况卡片，下方数据条，页面底部一行入口卡片
    about: {
      kicker: 'About us', title: '关于我们',   // 页面标题和副标题用 titles.about / subtitles.about；这两项目前没有页面在读取
      // paragraphs 每一项是一段：{ text, note } 是正文加文末的占位标记（note），{ placeholder } 表示整段都是占位。
      // 第 1 段只用站内已有的事实写成，文末标「简介草稿，待负责人确认」。
      // 第 2 段整段占位：实验平台、设备和合作养殖基地的情况待补充；不要写未经核实的设备型号、场地面积或合作单位。
      paragraphs: [
        { text: '实验室依托广东海洋大学机械与能源工程学院（阳江校区），由郑海坤副教授负责。实验室面向华南特色农业，围绕家禽个体表型测量、行为识别与健康监测研究计算机视觉与人工智能方法，并研制面向养殖生产的智能检测装备。', note: '简介草稿，待负责人确认' },
        { placeholder: '实验平台、设备与合作养殖基地的情况待补充。' },
      ],
      // 右栏「概况」卡片。value 是文字（字符串或 { zh, en }）；from 表示取站内已有数据：
      // pi = 负责人姓名（链接个人页），research = 四个研究方向（各链接研究方向页）；placeholder 表示这一项的值是占位
      facts: [
        { label: '依托单位', value: { zh: LAB.university + LAB.college.zh, en: LAB.college.en + ', ' + LAB.universityEn } },
        { label: '负责人', from: 'pi' },
        { label: '研究方向', from: 'research' },
        { label: '实验条件', placeholder: '实验平台、设备与基地待补充' },
      ],
      // 下方数据条只写标签；数字构建时由数据自动计算（key：papers 论文、patents 授权专利、software 软著、projects 项目）。
      // 首页首屏底部和「关于我们」页各有一条数据条，用的是同一份标签和同一个计算函数。
      // 团队人数暂不列入：名册目前只有 2 人，放进数据条显得单薄。
      stats: [
        { key: 'papers', label: '学术论文' },
        { key: 'patents', label: '授权专利' },
        { key: 'software', label: '软件著作权' },
        { key: 'projects', label: '科研项目' },
      ],
      img: '',   // 可选：左栏正文下方的 16:9 照片（站内路径，如 images/about.jpg）；留空则不显示
      // 页面底部的入口卡片：key 是页面键（标题取 nav 里对应的文字，链接到该页面），icon 是下方 ICONS 里的键，text 是卡片上的一句说明
      moreTitle: '继续了解',
      moreLinks: [
        { key: 'team', icon: 'team', text: '负责人与在读成员的简介、研究方向和个人主页。' },
        { key: 'gallery', icon: 'gallery', text: '实验室场景、实验基地与团队活动的照片。' },
        { key: 'research', icon: 'vision', text: '四个研究方向，以及各方向的代表性论文。' },
      ],
    },
    // 开放资源页（resources.html）。资源条目在本文件下方的 RESOURCES 数组里
    resources: {
      // 引言段和空状态卡的末尾都会接上负责人邮箱链接
      intro: '实验室愿意开放研究中使用的数据与代码。使用时请引用对应的论文；需要申请获取或合作，请发邮件联系 ',
      empty: '整理中，即将开放。如需提前获取或合作，请邮件联系 ',
      paperLabel: '相关论文', cite: '引用',
      kinds: ['DATASET', 'CODE', 'TOOL'],   // 卡片左上角的类型标签，依次对应 kind 的三种取值
      status: { open: '开放下载', request: '申请获取', soon: '即将开放' },
      sections: { datasets: '数据集', code: '代码与模型', tools: '工具与软件' },
      usage: {
        title: '使用与引用',
        // note 是接在正文后面的占位标记，条款确定后把它并入 text 并删掉 note
        items: [
          { title: '许可协议', text: '每项资源都标注了适用的许可协议，例如 CC BY 4.0、CC BY-NC 4.0。标注「开放下载」的资源按所标协议使用；标注「申请获取」的资源须经负责人同意。', note: '具体条款待确定' },
          { title: '引用要求', text: '使用实验室公开的数据集、代码或工具时，请引用对应的论文；资源卡片上的「引用」按钮可复制 BibTeX 题录。' },
          { title: '申请获取', text: '标注「申请获取」的资源不直接下载，请发邮件给负责人提出申请。', note: '申请条件与流程待补充' },
          { title: '养殖场授权与动物伦理', text: '涉及养殖场采集的数据，公开前须取得场方授权；涉及动物实验的研究，须注明伦理审批情况。', note: '授权范围与伦理审批信息待补充' },
        ],
      },
    },
    home: {
      kicker: '广东海洋大学 · 机械与能源工程学院（阳江校区）',
      tagline: '面向华南特色农业，以计算机视觉与人工智能研发精准养殖的智能检测技术与装备。',
      ctaAbout: '了解我们', ctaJoin: '加入我们',
      researchKicker: 'What we do', researchTitle: '研究方向', researchSub: '四个主要研究方向，点击查看详情',
      newsKicker: 'News', newsTitle: '最新动态', newsMore: '更多 +',
      joinKicker: 'Join us', joinTitle: '加入我们',
      joinText: '实验室常年招收对计算机视觉、人工智能与智慧农业感兴趣的硕士研究生与本科实习生，欢迎联系（招生细则占位，待补充）。',
      joinBtn: '查看招生信息',
      recruitKicker: '招生 · Recruiting',
      recruitText: '2026 级硕士研究生招生进行中 · 欢迎计算机 / 自动化 / 电子信息 / 畜牧背景的同学报考（招生信息占位）',
      recruitBtn: '查看招生信息',
      featuredKicker: 'Selected Work', featuredTitle: '代表性成果', featuredSub: '精选实验室成员发表的期刊论文，点击卡片查看原文。',
      featuredRead: '阅读原文 ↗', featEtAl: 'et al.', featConfirm: '待负责人确认',
      phNote: '本站含占位内容，正式上线前请逐一替换。',
    },
    research: {
      repPubs: '代表成果',
      phImg: '图片占位',
    },
    // 团队风采页（gallery.html）：照片网格与首页轮播共用 TEAM_LIFE
    gallery: {
      phPhoto: '照片占位',
    },
    team: {
      // lifeTitle、phPhoto 在团队风采并入团队页期间用过；团队风采恢复为独立页后不再被读取，照片占位标签在 gallery.phPhoto
      lifeTitle: '团队风采', phPhoto: '照片占位',
      seeLife: '查看团队风采 →',   // 团队页名册下方指向团队风采页的一行链接
      piLabel: '实验室负责人 · PI',
      piTitle: '副教授',
      piIntro: '郑海坤，工学博士，广东海洋大学机械与能源工程学院副教授。主要研究领域为计算机视觉检测技术、人工智能应用、智慧农业与精准畜牧业，长期从事面向生产过程的自动化、智能化技术与装备研发。',
      piKeywords: '计算机视觉 · 智慧农业 · 精准畜牧业',
      piHome: '个人主页 →',
      piEmailLabel: '邮箱',
      oneMember: '人', members: '人',
      memberSortNotes: {
        journalArticles: '第一作者在前。署名位次相同时，依次按 2025 年中科院大类分区（1 区优先）、2025 年期刊影响因子（高者优先）、发表日期（新者优先）排列。',
        patents: '按本人发明人位次排列；位次相同时，按中国专利公报日期由新到旧排列。',
      },
      memberSections: { journalArticles: '期刊论文', conferencePapers: '会议论文', ledProjects: '主持项目', joinedProjects: '参与项目', mastersThesis: '硕士学位论文', patents: '专利', softwareCopyrights: '软件著作权' },
    },
    pi: {
      name: '郑海坤',
      experienceTitle: '教育与工作经历', eduTitle: '教育经历', empTitle: '工作经历',
      metricsTitle: '学术指标',
      teachingTitle: '主讲课程',
      reviewTitle: '期刊审稿', reviewLead: '担任以下国际期刊审稿人：',
      awardsTitle: '获奖情况', serviceTitle: '学术兼职',
    },
    // 404 页（404.html）。两种语言都同时给出两个首页的链接：只支持一个错误页的平台会把它套在所有错误路径上
    notFound: {
      code: '404',
      title: '页面不存在', altTitle: 'Page not found',
      text: '您访问的页面不存在，可能已被移动或删除，也可能是地址有误。',
      home: '返回中文首页', homeLang: 'zh-CN',
      other: 'English homepage', otherLang: 'en',
    },
    pubs: {
      papersTitle: '学术论文', papersNote: '注：加粗为实验室负责人，* 为通讯作者。当前列表为负责人已有成果，其他成员论文待补充。',
      patentsTitle: '专利与软件著作权',
      projectsTitle: '科研项目',
      // {n} 是该项的数量，构建时按 PATENTS 自动计数后填入；没有记录的类型（如 util）不显示
      inv: '授权国家发明专利（{n} 项）', util: '授权实用新型专利（{n} 项）', app: '已公开发明专利申请（{n} 项）', sw: '软件著作权（{n} 项）',
      patentNo: '专利号', appNo: '申请号', regNo: '登记号', filedOn: '申请日', registeredOn: '登记日', copyrightHolders: '著作权人',
      filterAll: '全部', yearLabel: '年份', dirLabel: '方向', dirOther: '其他',
      copyBib: 'BibTeX', copied: '已复制 ✓',
    },
    news: {
      empty: '暂无动态（占位条目，待替换为真实新闻）。',
      expand: '展开详情', collapse: '收起', source: '阅读学院官网原文',
      // 首页轮播的无障碍文案；{n} {m} 是张数序号，{y} {m} {d} {mon} 是年、月、日和英文月份名
      carouselLabel: '最新动态', slideRole: '幻灯片', slideLabel: '第 {n} 张，共 {m} 张',
      dotsLabel: '选择一条动态', dotLabel: '查看第 {n} 张',
      pause: '暂停自动播放', play: '播放自动播放',
      dateSpoken: '{y}年{m}月{d}日', monthSpoken: '{y}年{m}月', dateUndated: '日期待定',
    },
    contact: {
      infoTitle: '联系方式', visitTitle: '来访地址',
      mapSource: '百度地图', mapOpen: '在百度地图中打开', mapLoading: '地图加载中 · 点击可在百度地图中打开', mapTap: '点击打开百度地图查看', mapAria: '在百度地图中查看校区位置',
      admissionsTitle: '招生信息', admissionsText: '实验室每年招收硕士研究生若干名，欢迎具有计算机、自动化、电子信息、畜牧等背景的同学报考；同时招收本科实习生参与科研项目。（招生细则占位，待补充）',
      admissionsBtn: '邮件联系负责人',
      emailLab: '实验室邮箱（占位）', emailPi: '负责人邮箱', phoneLabel: '电话（占位）', addressLabel: '通讯地址',
    },
    footer: {
      about: LAB.name.zh + '依托广东海洋大学机械与能源工程学院，聚焦计算机视觉、人工智能与智慧养殖交叉领域研究。（简介占位，可替换）',
      linksTitle: '快速链接', contactTitle: '联系我们', partnersTitle: '合作与链接',
      copyright: LAB.name.zh + ' · 广东海洋大学机械与能源工程学院',
      phNote: '本站含占位内容，正式发布前请替换。',
    },
    titles: { home: '首页', about: '关于我们', research: '研究方向', team: '团队成员', gallery: '团队风采', pubs: '科研成果', resources: '开放资源', news: '新闻动态', contact: '联系我们' },
  },

  en: {
    // Keys are page keys. aboutGroup is the text of the “About” parent item; about, team, gallery label the three entries in its menu
    nav: { home: 'Home', research: 'Research', team: 'Team', pubs: 'Publications', resources: 'Resources', news: 'News', contact: 'Contact', badge: 'Recruiting', aboutGroup: 'About', about: 'Overview', gallery: 'Team Life' },
    toggleTo: '中文',
    subtitles: {
      home: '', about: 'Overview of the lab', research: 'Interdisciplinary research for smart agriculture and precision livestock farming',
      team: 'A young and energetic research team', gallery: 'Lab scenes, experiment sites, and team activities', pubs: 'Papers · Patents · Projects',
      resources: 'Datasets · Code · Tools', news: 'Latest news and activities', contact: 'Visit, collaborate, and join us',
    },
    // Kickers above section headings: uppercase English on both language pages. Keys match the sections
    kickers: {
      publications: 'Publications', patents: 'Patents', projects: 'Projects',
      metrics: 'Metrics', cv: 'Curriculum Vitae', teaching: 'Teaching', awards: 'Awards', service: 'Service', review: 'Peer Review',
      contact: 'Contact', visit: 'Visit', explore: 'Explore',
      journalArticles: 'Publications', conferencePapers: 'Conferences', ledProjects: 'Projects Led', joinedProjects: 'Projects', mastersThesis: 'Thesis', softwareCopyrights: 'Software Copyrights',
      teamLife: 'Team life', datasets: 'Datasets', code: 'Code & Models', tools: 'Tools', usage: 'Guidelines',
    },
    // About page (about.html): two intro paragraphs + facts card, the stats bar, and a row of entry cards at the bottom
    about: {
      kicker: 'About us', title: 'About Us',   // the page title and subtitle come from titles.about / subtitles.about; nothing reads these two at present
      // Each paragraph is { text, note } (text followed by a placeholder note) or { placeholder } (the whole paragraph is a placeholder).
      // Paragraph 1 uses only facts already stated on this site and ends with a “draft” note. Paragraph 2 is entirely a placeholder.
      paragraphs: [
        { text: 'The lab is based at the College of Mechanical and Energy Engineering (Yangjiang Campus), Guangdong Ocean University, and is led by Associate Professor Haikun Zheng. Working toward South China’s specialty agriculture, it studies computer vision and artificial intelligence methods for measuring individual poultry traits and for behavior recognition and health monitoring, and develops intelligent detection equipment for livestock production.', note: 'Draft — awaiting the PI’s confirmation' },
        { placeholder: 'Details of the lab’s experimental platforms, equipment and partner farms are to be added.' },
      ],
      // Right-hand facts card. from = taken from existing site data: pi (PI name, linked) or research (the four directions, linked)
      facts: [
        { label: 'Host', value: { zh: LAB.university + LAB.college.zh, en: LAB.college.en + ', ' + LAB.universityEn } },
        { label: 'PI', from: 'pi' },
        { label: 'Research', from: 'research' },
        { label: 'Facilities', placeholder: 'Platforms, equipment and sites to be added' },
      ],
      // Labels only: the numbers are computed at build time (papers, patents, software, projects).
      // The home hero and the About page each show a stats bar built from these labels by one shared function.
      stats: [
        { key: 'papers', label: 'Papers' },
        { key: 'patents', label: 'Patents' },
        { key: 'software', label: 'Software Copyrights' },
        { key: 'projects', label: 'Projects' },
      ],
      img: '',   // optional 16:9 photo under the text (site path, e.g. images/about.jpg); empty = not shown
      // Entry cards at the bottom: key = page key (title from nav, links to that page), icon = key in ICONS below, text = one sentence on the card
      moreTitle: 'Keep exploring',
      moreLinks: [
        { key: 'team', icon: 'team', text: 'Profiles, research interests and personal homepages of the PI and current members.' },
        { key: 'gallery', icon: 'gallery', text: 'Photos of lab scenes, experiment sites and team activities.' },
        { key: 'research', icon: 'vision', text: 'Four research directions, with representative publications for each.' },
      ],
    },
    // Resources page (resources.html). Entries live in the RESOURCES array below.
    resources: {
      // the PI email link is appended to the intro and to each empty-state card
      intro: 'The lab makes data and code from its research openly available where possible. Please cite the associated paper when you use them; for access requests or collaboration, email ',
      empty: 'In preparation, coming soon. For early access or collaboration, please email ',
      paperLabel: 'Paper', cite: 'Cite',
      kinds: ['DATASET', 'CODE', 'TOOL'],   // type label on the card, in the order of the three kind values
      status: { open: 'Open', request: 'On request', soon: 'Coming soon' },
      sections: { datasets: 'Datasets', code: 'Code & Models', tools: 'Tools' },
      usage: {
        title: 'Usage & Citation',
        // note = placeholder appended to the text; merge it into text once the terms are settled
        items: [
          { title: 'Licenses', text: 'Each resource states its license, for example CC BY 4.0 or CC BY-NC 4.0. Resources marked “Open” may be used under the stated license; resources marked “On request” require the PI’s consent.', note: 'Exact terms to be confirmed' },
          { title: 'Citation', text: 'Please cite the associated paper when you use a dataset, code or tool; the “Cite” button on each resource card copies the BibTeX entry.' },
          { title: 'Requesting access', text: 'Resources marked “On request” are not downloadable directly. Please email the PI to request access.', note: 'Eligibility and procedure to be added' },
          { title: 'Farm authorization and animal ethics', text: 'Data collected on farms are released only with the farm’s authorization, and studies involving animals state their ethics approval.', note: 'Scope of authorization and approval details to be added' },
        ],
      },
    },
    home: {
      kicker: 'Guangdong Ocean University · College of Mechanical and Energy Engineering (Yangjiang Campus)',
      tagline: 'Computer vision and AI for precision livestock farming in South China’s specialty agriculture.',
      ctaAbout: 'About Us', ctaJoin: 'Join Us',
      researchKicker: 'What we do', researchTitle: 'Research Directions', researchSub: 'Four main research directions — click for details',
      newsKicker: 'News', newsTitle: 'Latest News', newsMore: 'More +',
      joinKicker: 'Join us', joinTitle: 'Join Us',
      joinText: 'We welcome master\'s students and undergraduate interns interested in computer vision, AI, and smart agriculture. (Admission details to be added.)',
      joinBtn: 'See Admissions',
      recruitKicker: 'Admissions · Recruiting',
      recruitText: 'We are recruiting master\'s students for 2026 — backgrounds in CS, automation, electronic engineering, and animal science are welcome. (Placeholder)',
      recruitBtn: 'See Admissions',
      featuredKicker: 'Selected Work', featuredTitle: 'Representative Publications', featuredSub: 'Selected journal articles by lab members. Select a paper to read it on the publisher’s site.',
      featuredRead: 'Read paper ↗', featEtAl: 'et al.', featConfirm: 'Awaiting the PI’s confirmation',
      phNote: 'This site contains placeholder content — replace before publishing.',
    },
    research: {
      repPubs: 'Representative Publications',
      phImg: 'Image placeholder',
    },
    // Team Life page (gallery.html): the photo grid and the home carousel share TEAM_LIFE
    gallery: {
      phPhoto: 'Photo placeholder',
    },
    team: {
      // lifeTitle and phPhoto were used while Team Life lived on the team page; they are no longer read. The photo placeholder label is gallery.phPhoto
      lifeTitle: 'Team Life', phPhoto: 'Photo placeholder',
      seeLife: 'See Team Life →',   // one-line link under the roster on the team page
      piLabel: 'Principal Investigator',
      piTitle: 'Associate Professor',
      piIntro: 'Haikun Zheng, Ph.D., is an Associate Professor at the College of Mechanical and Energy Engineering, Guangdong Ocean University. His research focuses on computer vision-based detection, AI applications, and smart agriculture and precision livestock farming, with long-term work on automation and intelligent equipment for production processes.',
      piKeywords: 'Computer Vision · Smart Agriculture · Precision Livestock Farming',
      piHome: 'Personal homepage →',
      piEmailLabel: 'Email',
      oneMember: ' member', members: ' members',
      memberSortNotes: {
        journalArticles: 'First-author papers appear first. Ties are broken by the 2025 CAS broad-category tier (Tier 1 first), then by the 2025 Journal Impact Factor (highest first), then by publication date (newest first).',
        patents: 'Ordered by inventor position, then by the publication date of the Chinese patent document (newest first).',
      },
      memberSections: { journalArticles: 'Journal articles', conferencePapers: 'Conference papers', ledProjects: 'Projects led', joinedProjects: 'Project participation', mastersThesis: 'Master’s thesis', patents: 'Patents', softwareCopyrights: 'Software copyrights' },
    },
    pi: {
      name: 'Haikun Zheng',
      experienceTitle: 'Education & Employment', eduTitle: 'Education', empTitle: 'Employment',
      metricsTitle: 'Academic Metrics',
      teachingTitle: 'Teaching',
      reviewTitle: 'Peer Review', reviewLead: 'Reviewer for the following international journals:',
      awardsTitle: 'Awards', serviceTitle: 'Academic Service',
    },
    notFound: {
      code: '404',
      title: 'Page not found', altTitle: '页面不存在',
      text: 'The page you are looking for does not exist. It may have been moved or deleted, or the address may be wrong.',
      home: 'Back to homepage', homeLang: 'en',
      other: '返回中文首页', otherLang: 'zh-CN',
    },
    pubs: {
      papersTitle: 'Journal & Conference Papers',
      papersNote: 'Note: bold indicates the PI; * indicates corresponding author. The current list covers the PI\'s published work; papers from other members will be added.',
      patentsTitle: 'Patents & Software Copyrights',
      projectsTitle: 'Research Projects',
      // {n} is the count, filled in at build time from PATENTS; a type with no records (e.g. util) is not shown
      inv: 'Granted National Invention Patents ({n})', util: 'Granted Utility Model Patents ({n})', app: 'Published Invention Patent Applications ({n})', sw: 'Software Copyrights ({n})',
      patentNo: 'Patent No.', appNo: 'Appl. No.', regNo: 'Reg. No.', filedOn: 'Filed', registeredOn: 'Registered', copyrightHolders: 'Copyright holders',
      filterAll: 'All', yearLabel: 'Year', dirLabel: 'Topic', dirOther: 'Other',
      copyBib: 'BibTeX', copied: 'Copied ✓',
    },
    news: {
      empty: 'No news yet (placeholder entries — replace with real news).',
      expand: 'Details', collapse: 'Collapse', source: 'Read the original college news',
      // Accessibility text for the home-page carousel; {n} {m} are slide numbers, {y} {m} {d} the date
      carouselLabel: 'Latest news', slideRole: 'slide', slideLabel: 'Slide {n} of {m}',
      dotsLabel: 'Choose an item', dotLabel: 'Go to slide {n}',
      pause: 'Pause automatic slideshow', play: 'Start automatic slideshow',
      dateSpoken: '{mon} {d}, {y}', monthSpoken: '{mon} {y}', dateUndated: 'date to be announced',
    },
    contact: {
      infoTitle: 'Contact', visitTitle: 'Visit',
      mapSource: 'Baidu Maps', mapOpen: 'Open in Baidu Maps', mapLoading: 'Loading map · click to open in Baidu Maps', mapTap: 'Tap to open in Baidu Maps', mapAria: 'View the campus location in Baidu Maps',
      admissionsTitle: 'Admissions', admissionsText: 'We recruit master\'s students every year from backgrounds in computer science, automation, electronic engineering, and animal science; undergraduate interns are also welcome. (Admission details to be added.)',
      admissionsBtn: 'Email the PI',
      emailLab: 'Lab email (placeholder)', emailPi: 'PI email', phoneLabel: 'Phone (placeholder)', addressLabel: 'Address',
    },
    footer: {
      about: 'The lab is hosted by the College of Mechanical and Energy Engineering, Guangdong Ocean University, working on the intersection of computer vision, AI, and smart livestock farming. (Placeholder)',
      linksTitle: 'Quick Links', contactTitle: 'Contact', partnersTitle: 'Partners & Links',
      copyright: LAB.name.en + ' · College of Mechanical and Energy Engineering, Guangdong Ocean University',
      phNote: 'This site contains placeholder content — replace before publishing.',
    },
    titles: { home: 'Home', about: 'About Us', research: 'Research', team: 'Team', gallery: 'Team Life', pubs: 'Publications', resources: 'Resources', news: 'News', contact: 'Contact' },
  },
};

// ---- 负责人个人页的履历信息 ----
// 来源：负责人原个人主页（整理自广东海洋大学官网教师介绍页、Google Scholar、ORCID，2026-10）。
// 简介、联系方式、论文、专利、项目直接复用本文件已有数据，这里只放原先没有的内容。
// 某项缺英文时，英文填 '(To be added)'，并记入 REPLACE-CHECKLIST.md。
const PI_PROFILE = {
  education: [
    { period: '2020.09 – 2024.06',
      zh: '华南农业大学，农业电气化与自动化专业，工学博士（国家公派，赴比利时鲁汶大学 KU Leuven 联合培养）',
      en: 'South China Agricultural University, Ph.D. in Agricultural Electrification and Automation (CSC-sponsored joint Ph.D. researcher at KU Leuven, Belgium)' },
    { period: '2018.09 – 2020.06',
      zh: '华南农业大学，农业工程与信息技术专业，农学硕士',
      en: 'South China Agricultural University, Master of Agriculture in Agricultural Engineering and Information Technology' },
    { period: '2013.09 – 2017.06',
      zh: '天津师范大学，软件工程专业，工学学士',
      en: 'Tianjin Normal University, B.Eng. in Software Engineering' },
  ],
  employment: [
    { period: { zh: '2024.07 – 至今', en: '2024.07 – Present' },
      zh: '广东海洋大学 机械与能源工程学院，副教授（阳江校区）',
      en: 'Associate Professor, College of Mechanical and Energy Engineering, Guangdong Ocean University (Yangjiang Campus)' },
  ],
  // Google Scholar 指标，随时间变化，更新时连同 note 里的检索时间一起改
  metrics: {
    items: [
      { num: '564', zh: '总引用', en: 'Citations' },
      { num: '12', zh: 'h 指数', en: 'h-index' },
      { num: '12', zh: 'i10 指数', en: 'i10-index' },
    ],
    note: { zh: '数据来源：Google Scholar（2026 年 10 月检索）', en: 'Source: Google Scholar (accessed Oct 2026)' },
  },
  teaching: [
    { zh: '《计算机视觉》', en: 'Computer Vision' },
    { zh: '《人工智能技术及应用》', en: 'Artificial Intelligence: Technology and Application' },
  ],
  // 期刊名中英文相同
  reviewer: ['Computers and Electronics in Agriculture', 'Animals', 'Smart Agricultural Technology', 'Sensors'],
  // 原主页没有以下两类信息，留空则页面不显示；补充格式：{ zh: '…', en: '…' }
  awards: [],
  service: [],
};

// ---- 研究方向（共享，zh/en 字段内嵌） ----
// pubs: PUBLICATIONS 数组下标，代表成果
const RESEARCH = [
  {
    id: 'vision', icon: 'vision', img: 'images/res-vision.svg',
    zh: { name: '计算机视觉检测技术', short: '复杂养殖环境下的目标检测、姿态估计与表型测量', desc: '融合深度学习与图像处理技术，研究自然光照、遮挡、密集群体等复杂养殖环境下的目标检测、个体识别、姿态估计与表型参数测量方法，研制面向生产过程的视觉检测装备。' },
    en: { name: 'Computer Vision-based Detection', short: 'Detection, pose estimation and phenotyping in complex farm environments', desc: 'Combining deep learning and image processing, we study object detection, individual identification, pose estimation, and phenotypic measurement under challenging farm conditions (natural light, occlusion, dense flocks), and develop vision-based detection equipment for production processes.' },
    pubs: [15, 8],
  },
  {
    id: 'ai', icon: 'ai', img: 'images/res-ai.svg',
    zh: { name: '人工智能应用研究', short: '深度学习、多模态感知与声音识别', desc: '研究深度神经网络、Transformer 等模型在养殖场景的轻量化部署与应用，包括多模态信息融合、声音识别、异常行为检测等，推动人工智能技术在农业领域的落地。' },
    en: { name: 'Artificial Intelligence Applications', short: 'Deep learning, multimodal sensing, and sound recognition', desc: 'We study lightweight deployment and application of deep neural networks and Transformer models in farming scenarios, including multimodal data fusion, sound recognition, and abnormal behavior detection, bringing AI into real agricultural practice.' },
    pubs: [2, 5],
  },
  {
    id: 'agri', icon: 'agri', img: 'images/res-agri.svg',
    zh: { name: '智慧农业', short: '农业信息化系统与智能巡检装备', desc: '面向农业生产全过程的信息化管理，研究云端数据管理、智能无人巡检等技术，构建面向农场的信息管理系统与智能装备体系。' },
    en: { name: 'Smart Agriculture', short: 'Farm information systems and intelligent inspection equipment', desc: 'Focusing on informatization of the whole production process, we study cloud-based data management and intelligent unmanned inspection technologies, building farm information systems and smart equipment.' },
    pubs: [16, 7],
  },
  {
    id: 'poultry', icon: 'poultry', img: 'images/res-poultry.svg',
    zh: { name: '精准畜牧业', short: '家禽表型测量、行为识别与健康监测', desc: '以家禽为研究对象，研究基于机器视觉与深度学习的体型参数测量（体重、跖骨、胸角等）、行为识别与健康监测方法，为精准养殖提供数据支撑。' },
    en: { name: 'Precision Livestock Farming', short: 'Poultry phenotyping, behavior recognition, and health monitoring', desc: 'Taking poultry as the research object, we study machine-vision and deep-learning methods for body measurement (weight, shank length, breast angle), behavior recognition, and health monitoring, providing data support for precision farming.' },
    pubs: [0, 6],
  },
];

// 成员论文排序统一使用 2025 年中科院大类分区和 2025 JIF（2026 年发布）。来源见维护清单第 4 节。
const JOURNAL_METRICS = {
  compag: { zone: 1, jif: 10.3 }, // Computers and Electronics in Agriculture
  eswa: { zone: 1, jif: 9.4 }, // Expert Systems with Applications
  inpa: { zone: 1, jif: 8.9 }, // Information Processing in Agriculture
  atech: { zone: 2, jif: 7.1 }, // Smart Agricultural Technology
  jas: { zone: 2, jif: 3.7 }, // Journal of Animal Science
  animals: { zone: 2, jif: 3.2 }, // Animals
};

// 成员页和首页共用的题录，不改变负责人论文列表及统计。
const MA_SHANK_2024 = {
  title: 'Measurement method for live chicken shank length based on improved ResNet and fused multi-source information',
  year: 2024, venue: 'Computers and Electronics in Agriculture', detail: '221: 108965', doi: '10.1016/j.compag.2024.108965',
  // 署名顺序与名册中马闯的论文记录一致，写成「姓 名」，与 PUBLICATIONS 的写法相同；
  // 供首页「代表性成果」卡片显示作者行——负责人姓名按 'Zheng Haikun' 匹配加粗，写成名在前就不会加粗
  authors: ['Ma Chuang', 'Zhang Tiemin', 'Zheng Haikun', 'Yang Jikang', 'Chen Ruitian', 'Fang Cheng'],
};

const ROPEWAY_SOFTWARE = {
  title: { zh: '“索眸智控”索道滑轮智能速度异常检测系统 V1.0', en: 'Suomou Zhikong: Intelligent Ropeway Pulley Speed Anomaly Detection System V1.0' },
  detail: { zh: '登记号：2026SR0255882 · 登记日：2026.02.09', en: 'Registration No. 2026SR0255882 · Registered 2026.02.09' },
};

// ---- 团队名册（负责人单列；空分组和没有记录的成果栏目不展示） ----
const TEAM = {
  groups: [
    { key: 'co-pi', zh: '实验室负责人 · Co-PI', en: 'Lab Head · Co-PI', roleEn: 'Lab Head · Co-PI' },
    { key: 'faculty', zh: '指导教师', en: 'Faculty', roleEn: 'Faculty Member' },
    { key: 'phd', zh: '博士研究生', en: 'Ph.D. Students', roleEn: 'Ph.D. Student' },
    { key: 'master', zh: '硕士研究生', en: 'Master’s Students', roleEn: 'Master’s Student' },
    { key: 'ugrad', zh: '在读本科生', en: 'Undergraduate Students', roleEn: 'Undergraduate Student' },
    { key: 'alumni', zh: '已毕业成员', en: 'Alumni', roleEn: 'Former Member' },
  ],
  members: [
    {
      id: 'lin-peiyi', group: 'co-pi', name: { zh: '林佩怡', en: 'Peiyi Lin' },
      photo: 'images/members/lin-peiyi.jpg',
      email: 'linpeiyi@gdou.edu.cn',
    },
    {
      id: 'ma-chuang', group: 'phd', name: { zh: '马闯', en: 'Chuang Ma' },
      photo: 'images/ma-chuang.jpg', // 来自下方本人 Google Scholar 档案
      // 研究方向标签同样取自该档案本人填写的领域
      keywords: { zh: '计算机视觉 · 深度学习 · 精准畜牧业 · 农业工程', en: 'Computer Vision · Deep Learning · Precision Livestock Farming · Agricultural Engineering' },
      bio: {
        zh: '马闯研究家禽体尺的非接触测量。两项第一作者研究分别针对活鸡的跖骨长度和胸角，采用改进的 ResNet 融合多源信息，从图像中估计这两项指标。',
        en: 'Chuang Ma studies non-contact measurement of poultry body traits. In two first-author studies, Ma combined an adapted ResNet model with data from multiple sources to estimate shank length and breast angle in live chickens.',
      },
      links: [
        { label: 'Google Scholar', url: 'https://scholar.google.com/citations?user=-_7p25gAAAAJ&hl=zh-CN' },
      ],
      journalArticles: [
        {
          rank: 1, journal: 'compag', date: '2026-12',
          title: 'Non-contact measurement of breast angle in live chickens based on improved ResNet and multi-source information fusion',
          detail: 'Chuang Ma, Jikang Yang, Ruitian Chen, Biyi Cheng, Cheng Fang, Kai Zhu, Haikun Zheng. Computers and Electronics in Agriculture, 255 (2026), 112333.',
          sources: [{ label: 'DOI: 10.1016/j.compag.2026.112333', url: 'https://doi.org/10.1016/j.compag.2026.112333' }],
        },
        {
          rank: 1, journal: 'animals', date: '2026-08-21',
          title: 'Measurement of Shank Length in Live Chickens Using Visible–Infrared Image Fusion and Keypoint Prediction',
          detail: 'Chuang Ma, Rui Chen, Kaixiang Huang, Xueming Yin, Zhaorui Cai, Haowen He, Jianbin Huang, Jikang Yang, Cheng Fang. Animals, 16(16) (2026), 2624.',
          sources: [{ label: 'DOI: 10.3390/ani16162624', url: 'https://doi.org/10.3390/ani16162624' }],
        },
        {
          rank: 3, journal: 'atech', date: '2026-12',
          title: 'Multimodal semantic segmentation measurement of shank length in live chickens based on SegFormer and geometric positioning strategy',
          detail: 'Haikun Zheng, Zhengeng Lin, Chuang Ma, Peiyi Lin, Zhouxin Liang, Wentao Bi, Yuqi Guo, Tingting Jiang, Kai Yuan, Lizhe Ma, Hongyu Ding. Smart Agricultural Technology, 15 (2026), 102641.',
          sources: [{ label: 'DOI: 10.1016/j.atech.2026.102641', url: 'https://doi.org/10.1016/j.atech.2026.102641' }],
        },
        {
          rank: 3, journal: 'eswa', date: '2026-06',
          title: 'A collision-free motion planning method for cable-drive redundant manipulators with deep reinforcement learning-based expert guidance and long short-term memory',
          detail: 'Biyi Cheng, Xinde Zhang, Chuang Ma, Jiaxiang Li, Kaixiang Huang, Chiliang Zhong, Yingyuan Guan, Xueming Yin, Yuyuan Qiu, Xuan Wang, Hongjun Wang. Expert Systems with Applications, 315 (2026), 131768.',
          sources: [{ label: 'DOI: 10.1016/j.eswa.2026.131768', url: 'https://doi.org/10.1016/j.eswa.2026.131768' }],
        },
        {
          rank: 2, journal: 'animals', date: '2026-01-23',
          title: 'Dead Chicken Identification Method Based on a Spatial-Temporal Graph Convolution Network',
          detail: 'Jikang Yang, Chuang Ma, Haikun Zheng, Zhenlong Wu, Xiaohuan Chao, Cheng Fang, Boyi Xiao. Animals, 16(3) (2026), 368.',
          sources: [{ label: 'DOI: 10.3390/ani16030368', url: 'https://doi.org/10.3390/ani16030368' }],
        },
        {
          rank: 2, journal: 'inpa', date: '2026-01',
          title: 'Multimodal abnormal and dead laying hen detection using transformer-based model',
          detail: 'Jikang Yang, Chuang Ma, Haikun Zheng, Zhenlong Wu, Tiemin Zhang, Cheng Fang. Information Processing in Agriculture (2026).',
          sources: [{ label: 'DOI: 10.1016/j.inpa.2026.01.006', url: 'https://doi.org/10.1016/j.inpa.2026.01.006' }],
        },
        {
          rank: 2, journal: 'compag', date: '2025-07',
          title: 'Weight prediction method for individual live chickens based on single-view point cloud information',
          detail: 'Haikun Zheng, Chuang Ma, Dong Liu, Junduan Huang, Ruitian Chen, Cheng Fang, Jikang Yang, Daniel Berckmans, Tomas Norton, Tiemin Zhang. Computers and Electronics in Agriculture, 234 (2025), 110232.',
          sources: [{ label: 'DOI: 10.1016/j.compag.2025.110232', url: 'https://doi.org/10.1016/j.compag.2025.110232' }],
        },
        {
          rank: 1, journal: 'compag', date: '2024-06',
          title: MA_SHANK_2024.title,
          detail: 'Chuang Ma, Tiemin Zhang, Haikun Zheng, Jikang Yang, Ruitian Chen, Cheng Fang. Computers and Electronics in Agriculture, 221 (2024), 108965.',
          sources: [{ label: 'DOI: ' + MA_SHANK_2024.doi, url: 'https://doi.org/' + MA_SHANK_2024.doi }],
        },
        {
          rank: 5, journal: 'compag', date: '2024-11',
          title: 'A detection method for dead caged hens based on improved YOLOv7',
          detail: 'Jikang Yang, Tiemin Zhang, Cheng Fang, Haikun Zheng, Chuang Ma, Zhenlong Wu. Computers and Electronics in Agriculture, 226 (2024), 109388.',
          sources: [{ label: 'DOI: 10.1016/j.compag.2024.109388', url: 'https://doi.org/10.1016/j.compag.2024.109388' }],
        },
        {
          rank: 5, journal: 'animals', date: '2024-06-12',
          title: 'MCP: Multi-Chicken Pose Estimation Based on Transfer Learning',
          detail: 'Cheng Fang, Zhenlong Wu, Haikun Zheng, Jikang Yang, Chuang Ma, Tiemin Zhang. Animals, 14(12) (2024), 1774.',
          sources: [{ label: 'DOI: 10.3390/ani14121774', url: 'https://doi.org/10.3390/ani14121774' }],
        },
        {
          rank: 5, journal: 'jas', date: '2023-07-25',
          title: 'Super-resolution fusion optimization for poultry detection: a multi-object chicken detection method',
          detail: 'Zhenlong Wu, Tiemin Zhang, Cheng Fang, Jikang Yang, Chuang Ma, Haikun Zheng, Hongzhi Zhao. Journal of Animal Science, 101 (2023), skad249.',
          sources: [{ label: 'DOI: 10.1093/jas/skad249', url: 'https://doi.org/10.1093/jas/skad249' }],
        },
        {
          rank: 6, journal: 'compag', date: '2022-06',
          title: 'Shank length and circumference measurement algorithm of breeder chickens based on extraction of regional key points',
          detail: 'Haikun Zheng, Cheng Fang, Tiemin Zhang, Hongzhi Zhao, Jikang Yang, Chuang Ma. Computers and Electronics in Agriculture, 197 (2022), 106989.',
          sources: [{ label: 'DOI: 10.1016/j.compag.2022.106989', url: 'https://doi.org/10.1016/j.compag.2022.106989' }],
        },
      ],
      ledProjects: [],
      joinedProjects: [],
      softwareCopyrights: [],
      patents: [
        {
          rank: 4, date: '2024-04-12',
          title: { zh: '可见光与红外相机融合式种鸡参数测定仪及柔性夹持器', en: 'Breeder chicken parameter measurement instrument in which visible-light camera and infrared camera are combined, and flexible gripper' },
          detail: { zh: '华南农业大学申请，马闯为第 4 发明人。中国授权（2024）与美国授权（2026）为同一专利族。', en: 'Applicant: South China Agricultural University. Chuang Ma is the fourth named inventor. The Chinese (2024) and US (2026) grants belong to the same patent family.' },
          sources: [
            { label: 'CN115695967B', url: 'https://patents.google.com/patent/CN115695967B/zh' },
            { label: 'US12653163B2', url: 'https://patents.google.com/patent/US12653163B2/en' },
          ],
        },
        {
          rank: 2, date: '2024-05-03',
          title: { zh: '基于可见光与红外图像融合的鸡胸角测量方法、系统及介质', en: 'Chicken breast angle measurement method, system and medium based on visible light and infrared image fusion' },
          detail: { zh: '华南农业大学申请，马闯为第 2 发明人。中国发明专利申请，2024 年公开。', en: 'Applicant: South China Agricultural University. Chuang Ma is the second named inventor. Chinese patent application published in 2024.' },
          sources: [{ label: 'CN117974749A', url: 'https://patents.google.com/patent/CN117974749A/zh' }],
        },
        {
          rank: 2, date: '2023-10-27',
          title: { zh: '用于活体家禽表型参数测定的可见光与红外图像融合方法及系统', en: 'Visible light and infrared image fusion method and system for measuring phenotype parameters of living poultry' },
          detail: { zh: '2023 年申请公开，马闯为第 2 发明人。', en: 'Application published in 2023; Chuang Ma is the second named inventor.' },
          sources: [{ label: 'CN116958002A', url: 'https://patents.google.com/patent/CN116958002A/zh' }],
        },
        {
          rank: 4, date: '2022-11-15',
          title: { zh: '基于红外特征提取的鸡胫骨测量方法、系统、设备及介质', en: 'Chicken tibia measuring method, system, equipment and medium based on infrared feature extraction' },
          detail: { zh: '2022 年申请公开，马闯为第 4 发明人。', en: 'Application published in 2022; Chuang Ma is the fourth named inventor.' },
          sources: [{ label: 'CN115346235A', url: 'https://patents.google.com/patent/CN115346235A/zh' }],
        },
        {
          rank: 2, date: '2026-06-16',
          title: { zh: '家禽胴体品质检测方法及相关设备', en: 'Poultry carcass quality detection method and related equipment' },
          detail: { zh: '2026 年申请公开，马闯为第 2 发明人。', en: 'Application published in 2026; Chuang Ma is the second named inventor.' },
          sources: [{ label: 'CN122223744A', url: 'https://patents.google.com/patent/CN122223744A/zh' }],
        },
        {
          rank: 4, date: '2026-06-16',
          title: { zh: '饲料霉变状态检测方法、装置及电子设备', en: 'Feed mildew state detection method and device and electronic equipment' },
          detail: { zh: '2026 年申请公开，马闯为第 4 发明人。', en: 'Application published in 2026; Chuang Ma is the fourth named inventor.' },
          sources: [{ label: 'CN122223388A', url: 'https://patents.google.com/patent/CN122223388A/zh' }],
        },
        {
          rank: 3, date: '2026-05-12',
          title: { zh: '鸡蛋质量检测方法及相关设备', en: 'Egg quality detection method and related equipment' },
          detail: { zh: '2026 年申请公开，马闯为第 3 发明人。', en: 'Application published in 2026; Chuang Ma is the third named inventor.' },
          sources: [{ label: 'CN122023236A', url: 'https://patents.google.com/patent/CN122023236A/zh' }],
        },
        {
          rank: 3, date: '2026-05-12',
          title: { zh: '鸡只数量检测方法、装置、设备、介质及程序产品', en: 'Chicken number detection method, device, equipment, medium and program product' },
          detail: { zh: '2026 年申请公开，马闯为第 3 发明人。', en: 'Application published in 2026; Chuang Ma is the third named inventor.' },
          sources: [{ label: 'CN122023237A', url: 'https://patents.google.com/patent/CN122023237A/zh' }],
        },
        {
          rank: 8, date: '2026-05-12',
          title: { zh: '冗余绳驱机械臂感知决策执行一体化智能控制方法及系统', en: 'Redundant rope-driven mechanical arm perception decision execution intelligent control method and system' },
          detail: { zh: '2026 年申请公开，马闯为第 8 发明人。', en: 'Application published in 2026; Chuang Ma is the eighth named inventor.' },
          sources: [{ label: 'CN122008187A', url: 'https://patents.google.com/patent/CN122008187A/zh' }],
        },
      ],
      mastersThesis: [
        {
          title: { zh: '基于可见光与红外图像融合的活鸡体尺参数测定与试验研究', en: 'Measurement and Experimental Study for Live Chicken Body Size Parameters Based on Fused Visible and Infrared Images' },
          detail: { zh: '马闯，农业工程专业，工学硕士学位论文，2024 年。导师：张铁民。', en: 'Chuang Ma, master’s thesis in agricultural engineering, 2024. Supervisor: Tiemin Zhang.' },
          sources: [{ label: { zh: '中国知网（CNKI）', en: 'China National Knowledge Infrastructure (CNKI)' }, url: 'https://kns.cnki.net/kcms2/article/abstract?v=X-x4mpmC3ZRd9kW44UzW1CanBRJKe5v0cvNM6FzxFPYG2uLHF-A-8ePo-P40a5_kv0GtQa1Z5Jvn2vr0uzUxExVS-vuPFDYhdavF6fnSZurr5ZwWJS98ThTIIf9mTxwqv5COTbY7btTwcBXU7yyFuoccPArTL_ujvaFfH6h8BvusCb9hKN5yE3c_jIxB_SQ9' }],
        },
      ],
    },
    {
      id: 'xiao-enqi', group: 'ugrad', name: { zh: '肖恩麒', en: 'Enqi Xiao' },
      softwareCopyrights: [ROPEWAY_SOFTWARE],
      photo: 'images/members/xiao-enqi.jpg',
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
    },
    {
      id: 'wu-shuoyu', group: 'ugrad', name: { zh: '吴烁宇', en: 'Shuoyu Wu' },
      photo: 'images/members/wu-shuoyu.jpg',
      softwareCopyrights: [ROPEWAY_SOFTWARE],
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
    },
    {
      id: 'guo-yuqi', group: 'ugrad', name: { zh: '郭宇奇', en: 'Yuqi Guo' },
      softwareCopyrights: [ROPEWAY_SOFTWARE],
      photo: 'images/members/guo-yuqi.jpg',
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
      journalArticles: [{
        rank: 7, journal: 'atech', date: '2026-10-14',
        title: 'Multimodal semantic segmentation measurement of shank length in live chickens based on SegFormer and geometric positioning strategy',
        detail: 'Haikun Zheng, Zhengeng Lin, Chuang Ma, Peiyi Lin, Zhouxin Liang, Wentao Bi, Yuqi Guo, Tingting Jiang, Kai Yuan, Lizhe Ma, Hongyu Ding. Smart Agricultural Technology, 15 (2026), 102641.',
        sources: [{ label: 'DOI: 10.1016/j.atech.2026.102641', url: 'https://doi.org/10.1016/j.atech.2026.102641' }, { label: { zh: '查看 PDF', en: 'View PDF' }, url: 'files/papers/segformer-shank-length-2026.pdf' }],
      }],
      conferencePapers: [{
        title: 'Drone-Based Visual Anomaly Detection and Compensation Technology for Cable Deviation in Ropeway Systems',
        detail: 'Peiyi Lin, Yuqi Guo, Shuoyu Wu, Shinan Zhang, Xuyang Li, Haikun Zheng. 2025 International Conference on Intelligent Manufacturing, Robotics and Automation (IMRA).',
        sources: [{ label: 'DOI: 10.1109/IMRA67474.2025.11512401', url: 'https://doi.org/10.1109/IMRA67474.2025.11512401' }, { label: { zh: '查看 PDF', en: 'View PDF' }, url: 'files/papers/ropeway-cable-deviation-2025.pdf' }],
      }],
    },
    {
      id: 'zhong-qingkai', group: 'ugrad', name: { zh: '钟庆凯', en: 'Qingkai Zhong' },
      softwareCopyrights: [ROPEWAY_SOFTWARE],
      photo: 'images/members/zhong-qingkai.jpg',
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
    },
    {
      id: 'lin-zhengeng', group: 'ugrad', name: { zh: '林镇耿', en: 'Zhengeng Lin' },
      softwareCopyrights: [ROPEWAY_SOFTWARE],
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
    },
    {
      id: 'bi-wentao', group: 'ugrad', name: { zh: '毕文滔', en: 'Wentao Bi' },
      photo: 'images/members/bi-wentao.jpg',
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
    },
    {
      id: 'liang-zhouxin', group: 'ugrad', name: { zh: '梁周信', en: 'Zhouxin Liang' },
      softwareCopyrights: [ROPEWAY_SOFTWARE],
      photo: 'images/members/liang-zhouxin.jpg',
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
    },
    {
      id: 'hong-duoxun', group: 'ugrad', name: { zh: '洪铎洵', en: 'Duoxun Hong' },
      photo: 'images/members/hong-duoxun.jpg',
      title: { zh: '2024 级 · 机器人工程', en: '2024 Cohort · Robotics Engineering' },
    },
    {
      id: 'cheng-liqiang', group: 'ugrad', name: { zh: '程立强', en: 'Liqiang Cheng' },
      title: { zh: '2025 级 · 机器人工程', en: '2025 Cohort · Robotics Engineering' },
    },
    {
      id: 'ye-qinjian', group: 'ugrad', name: { zh: '叶亲健', en: 'Qinjian Ye' },
      photo: 'images/members/ye-qinjian.jpg',
      title: { zh: '2025 级 · 机械设计制造及其自动化', en: '2025 Cohort · Mechanical Design, Manufacturing and Automation' },
    },
    {
      id: 'weng-youming', group: 'ugrad', name: { zh: '翁友铭', en: 'Youming Weng' },
      photo: 'images/members/weng-youming.jpg',
      title: { zh: '2025 级 · 机械设计制造及其自动化', en: '2025 Cohort · Mechanical Design, Manufacturing and Automation' },
    },
    {
      id: 'ke-baihui', group: 'ugrad', name: { zh: '柯柏惠', en: 'Baihui Ke' },
      photo: 'images/members/ke-baihui.jpg',
      title: { zh: '2026 级 · 机器人工程', en: '2026 Cohort · Robotics Engineering' },
    },
    {
      id: 'li-siyang', group: 'ugrad', name: { zh: '李偲杨', en: 'Siyang Li' },
      photo: 'images/members/li-siyang.jpg',
      title: { zh: '2026 级 · 机械设计制造及其自动化', en: '2026 Cohort · Mechanical Design, Manufacturing and Automation' },
    },
    {
      id: 'liu-xinnian', group: 'ugrad', name: { zh: '刘心念', en: 'Xinnian Liu' },
      photo: 'images/members/liu-xinnian.jpg',
      title: { zh: '2026 级 · 机器人工程', en: '2026 Cohort · Robotics Engineering' },
    },
    {
      id: 'li-yijing', group: 'ugrad', name: { zh: '李依静', en: 'Yijing Li' },
      photo: 'images/members/li-yijing.jpg',
      title: { zh: '2026 级 · 电气工程及其自动化', en: '2026 Cohort · Electrical Engineering and Automation' },
    },
  ],
};

// ---- 新闻动态（detail 为点击「展开详情」后的内容） ----
// date 统一写作 YYYY-MM-DD，未定的部分写 XX（首页徽章显示 --）。
// img 是首页「最新动态」轮播用的横图（建议放 images/news/）：填了 img 的条目才会进入轮播，不填的只出现在新闻页。
// 各来源合计最多 6 条进入首页轮播；未配图的条目只留在新闻页。
const NEWS = [
  {
    id: 'asim-2026',
    date: '2026-12-09',
    img: 'images/news/asim-2026-group.png',
    photos: [
      { img: 'images/news/asim-2026-group.png', caption: { zh: '参会师生合影', en: 'Group photo of participating faculty and students' } },
      { img: 'images/news/asim-2026-certificate.png', caption: { zh: '分论坛现场证书合影', en: 'Certificate photo at the symposium' } },
      { img: 'images/news/asim-2026-ropeway.png', caption: { zh: '索道缆绳视觉测量研究报告', en: 'Research presentation on visual measurement of ropeway cables' } },
      { img: 'images/news/asim-2026-poultry.png', caption: { zh: '活鸡跖骨长度视觉测量研究报告', en: 'Research presentation on visual measurement of chicken shank length' } },
      { img: 'images/news/asim-2026-lychee.png', caption: { zh: '荔枝果串多视角点云数据集研究报告', en: 'Research presentation on a multiview point-cloud dataset for lychee clusters' } },
    ],
    tag: { zh: '学术交流', en: 'Academic Event' },
    title: {
      zh: '郑海坤主持 ASIM 2026 国际会议分论坛，团队学生作学术报告',
      en: 'Haikun Zheng Chairs an ASIM 2026 Symposium with Student Research Presentations',
    },
    summary: {
      zh: '12 月 5 日，第五届先进传感与智能制造国际会议（ASIM 2026）在重庆开幕，郑海坤博士担任“复杂环境下的先进传感与可靠制造技术”分论坛主席。',
      en: 'The Fifth International Conference on Advanced Sensing and Intelligent Manufacturing (ASIM 2026) opened in Chongqing on December 5. Dr. Haikun Zheng chaired a symposium on advanced sensing and reliable manufacturing in complex environments.',
    },
    detail: {
      zh: '分论坛围绕多模态感知、传感器融合、精密传动、智能机器人及健康监测等主题展开交流。研究生韦经焕及本科生吴烁宇、林镇耿、程立强、钟宇涛、梁周信参与学术交流并作报告，展示了团队在智能感知与制造等领域的科研进展。',
      en: 'The symposium covered multimodal sensing, sensor fusion, precision transmission, intelligent robotics and health monitoring. Graduate student Jinghuan Wei and undergraduate students Shuoyu Wu, Zhengeng Lin, Liqiang Cheng, Yutao Zhong and Zhouxin Liang presented their research and participated in academic exchanges.',
    },
    source: 'https://www.gdou.edu.cn/jnxy/info/1009/4812.htm',
  },
  { date: '2026-XX-XX', img: 'images/photo-slot.svg', tag: { zh: '论文发表', en: 'Publication' }, title: { zh: '（占位）论文被期刊收录动态标题', en: '(Placeholder) Paper accepted by journal' }, summary: { zh: '（占位）一句话描述论文内容与意义。', en: '(Placeholder) One-sentence summary of the paper.' }, detail: { zh: '（占位）新闻详情将在这里展开：研究背景、方法亮点、发表信息与意义、相关链接等。', en: '(Placeholder) Full story expands here: background, highlights, publication info, and links.' } },
  { date: '2026-XX-XX', img: 'images/photo-slot.svg', tag: { zh: '竞赛获奖', en: 'Award' }, title: { zh: '（占位）团队在竞赛中获奖动态标题', en: '(Placeholder) Team wins award in competition' }, summary: { zh: '（占位）竞赛名称、奖项等级与获奖成员。', en: '(Placeholder) Competition name, award level, and winners.' }, detail: { zh: '（占位）新闻详情将在这里展开：竞赛过程、获奖名单、指导老师等。', en: '(Placeholder) Full story expands here: competition journey, winners, and supervisors.' } },
  { date: '2025-XX-XX', tag: { zh: '学术交流', en: 'Academic Event' }, title: { zh: '（占位）参加学术会议动态标题', en: '(Placeholder) Attended academic conference' }, summary: { zh: '（占位）会议名称、报告内容与参会成员。', en: '(Placeholder) Conference name, talk, and participants.' }, detail: { zh: '（占位）新闻详情将在这里展开：会议概况、报告摘要、见闻与收获。', en: '(Placeholder) Full story expands here: conference overview, talk abstract, and takeaways.' } },
  { date: '2025-XX-XX', tag: { zh: '团队活动', en: 'Team Life' }, title: { zh: '（占位）团建/迎新活动动态标题', en: '(Placeholder) Team building activity' }, summary: { zh: '（占位）活动内容简述。', en: '(Placeholder) Brief description of the activity.' }, detail: { zh: '（占位）新闻详情将在这里展开：活动照片与花絮。', en: '(Placeholder) Full story expands here: photos and highlights.' } },
];

// ---- 科研项目（负责人已有，真实数据） ----
const PROJECTS = {
  zh: [
    { name: '广东海洋大学科研启动项目：基于多源信息融合的个体活禽表型非接触测量方法研究', detail: '经费 20 万元 · 主持' },
    { name: '国家自然科学基金面上项目：群养家禽行为感知与智能调控技术', detail: '经费 30 万元 · 参与' },
    { name: '广东省重点领域研发计划：电力线缆智能无人化巡检系统', detail: '经费 200 万元 · 参与（负责视觉检测模块）' },
  ],
  en: [
    { name: 'GDOU Talent Startup Project: Non-contact measurement of individual live-poultry phenotypes based on multi-source information fusion', detail: '200k CNY · PI' },
    { name: 'NSFC General Program: Behavior perception and intelligent regulation technology for group-housed poultry', detail: '300k CNY · Co-investigator' },
    { name: 'Key-Area R&D Program of Guangdong: Intelligent unmanned inspection system for power cables', detail: '2M CNY · Participant (vision module lead)' },
  ],
};

// ---- 论文（负责人真实数据，来源 Google Scholar / Crossref，2026-10 更新） ----
// corr: true = 负责人为通讯作者
// highlight: { img, date }（可选）= 进入首页「最新动态」轮播：img 是横图（建议放 images/news/），
// date 写 YYYY-MM-DD，只精确到月的写 YYYY-MM-XX（按 Crossref 的出版日期）。
// 成果页上每篇论文的锚点是 publications.html#pub-<DOI 转成的标识>，见下方 pubAnchorId。
const PUBLICATIONS = [
  { year: 2026, authors: ['Zheng Haikun', 'Lin Zhengeng', 'Ma Chuang', 'Lin Peiyi', 'Liang Zhouxin', 'Bi Wentao', 'Guo Yuqi', 'Jiang Tingting', 'Yuan Kai', 'Ma Lizhe', 'Ding Hongyu'], title: 'Multimodal semantic segmentation measurement of shank length in live chickens based on SegFormer and geometric positioning strategy', venue: 'Smart Agricultural Technology', detail: '15: 102641', doi: '10.1016/j.atech.2026.102641', pdf: 'files/papers/segformer-shank-length-2026.pdf', highlight: { img: 'images/photo-slot.svg', date: '2026-12-XX' } },
  { year: 2026, corr: true, authors: ['Ma Chuang', 'Yang Jikang', 'Chen Ruitian', 'Cheng Biyi', 'Fang Cheng', 'Zhu Kai', 'Zheng Haikun'], title: 'Non-contact measurement of breast angle in live chickens based on improved ResNet and multi-source information fusion', venue: 'Computers and Electronics in Agriculture', detail: '255: 112333', doi: '10.1016/j.compag.2026.112333' },
  { year: 2026, authors: ['Fang Cheng', 'Yang Jikang', 'Zhang Tiemin', 'Zheng Haikun', 'Li Hongwei', 'Huang Junduan'], title: 'CSLTSM-Net: A lightweight two-stream mixed neural network for chicken sound recognition', venue: 'Computers and Electronics in Agriculture', detail: '240: 111191', doi: '10.1016/j.compag.2025.111191' },
  { year: 2026, authors: ['Yu Jianchao', 'Ding Hongyu', 'Bi Wentao', 'Lin Peiyi', 'Yu Xiaoze', 'Jiang Tingting', 'Ma Lizhe', 'Zheng Haikun'], title: 'Head–Body–Tail Segmentation of Poultry 3D Point Clouds Under Different Annotation Budgets: A Comparison of PCA-Based Rules and PointNet++-Based Methods', venue: 'Animals', detail: '16(16): 2501', doi: '10.3390/ani16162501' },
  { year: 2026, authors: ['Yang Jikang', 'Ma Chuang', 'Zheng Haikun', 'Wu Zhenlong', 'Chao Xiaohuan', 'Fang Cheng', 'Xiao Boyi'], title: 'Dead Chicken Identification Method Based on a Spatial-Temporal Graph Convolution Network', venue: 'Animals', detail: '16(3): 368', doi: '10.3390/ani16030368' },
  { year: 2026, authors: ['Yang Jikang', 'Ma Chuang', 'Zheng Haikun', 'Wu Zhenlong', 'Zhang Tiemin', 'Fang Cheng'], title: 'Multimodal abnormal and dead laying hen detection using transformer-based model', venue: 'Information Processing in Agriculture', detail: '', doi: '10.1016/j.inpa.2026.01.006' },
  { year: 2025, authors: ['Zheng Haikun', 'Ma Chuang', 'Liu Dong', 'Huang Junduan', 'Chen Ruitian', 'Fang Cheng', 'Yang Jikang', 'Berckmans Daniel', 'Norton Tomas', 'Zhang Tiemin'], title: 'Weight prediction method for individual live chickens based on single-view point cloud information', venue: 'Computers and Electronics in Agriculture', detail: '234: 110232', doi: '10.1016/j.compag.2025.110232', highlight: { img: 'images/photo-slot.svg', date: '2025-07-XX' } },
  { year: 2025, conf: true, authors: ['Lin Peiyi', 'Guo Yuqi', 'Wu Shuoyu', 'Zhang Shinan', 'Li Xuyang', 'Zheng Haikun'], title: 'Drone-Based Visual Anomaly Detection and Compensation Technology for Cable Deviation in Ropeway Systems', venue: '2025 International Conference on Intelligent Manufacturing, Robotics and Automation (IMRA)', detail: '', doi: '10.1109/IMRA67474.2025.11512401', pdf: 'files/papers/ropeway-cable-deviation-2025.pdf' },
  { year: 2024, corr: true, authors: ['Yang Jikang', 'Zhang Tiemin', 'Fang Cheng', 'Zheng Haikun', 'Ma Chuang', 'Wu Zhenlong'], title: 'A detection method for dead caged hens based on improved YOLOv7', venue: 'Computers and Electronics in Agriculture', detail: '226: 109388', doi: '10.1016/j.compag.2024.109388' },
  { year: 2024, authors: ['Zheng Haikun', 'Fang Cheng', 'Zhang Tiemin', 'Huang Junduan'], title: 'MCP: Multi-Chicken Pose Estimation Based on Transfer Learning', venue: 'Animals', detail: '14(12): 1774', doi: '10.3390/ani14121774' },
  { year: 2024, authors: ['Fang Cheng', 'Zhuang Xiaolin', 'Zheng Haikun', 'Yang Jikang', 'Zhang Tiemin'], title: 'The Posture Detection Method of Caged Chickens Based on Computer Vision', venue: 'Animals', detail: '14(21): 3059', doi: '10.3390/ani14213059' },
  { year: 2023, authors: ['Wu Zhenlong', 'Zhang Tiemin', 'Fang Cheng', 'Yang Jikang', 'Ma Chuang', 'Zheng Haikun', 'Zhao Hongzhi'], title: 'Super-resolution fusion optimization for poultry detection: a multi-object chicken detection method', venue: 'Journal of Animal Science', detail: '101(11): skad249', doi: '10.1093/jas/skad249' },
  { year: 2023, authors: ['Yang Jikang', 'Zhang Tiemin', 'Fang Cheng', 'Zheng Haikun'], title: 'A defencing algorithm based on deep learning improves the detection accuracy of caged chickens', venue: 'Computers and Electronics in Agriculture', detail: '204: 107501', doi: '10.1016/j.compag.2022.107501' },
  { year: 2022, authors: ['Zheng Haikun', 'Fang Cheng', 'Zhang Tiemin', 'Zhao Hongzhi', 'Yang Jikang', 'Ma Chuang'], title: 'Shank length and circumference measurement algorithm of breeder chickens based on extraction of regional key points', venue: 'Computers and Electronics in Agriculture', detail: '197: 106989', doi: '10.1016/j.compag.2022.106989' },
  { year: 2022, authors: ['Fang Cheng', 'Zheng Haikun', 'Yang Jikang', 'Deng Hongfeng', 'Zhang Tiemin'], title: 'Study on Poultry Pose Estimation Based on Multi-Parts Detection', venue: 'Animals', detail: '12(10): 1322', doi: '10.3390/ani12101322' },
  { year: 2021, authors: ['Fang Cheng', 'Zhang Tiemin', 'Zheng Haikun', 'Huang Junduan', 'Cuan Kaixuan'], title: 'Pose estimation and behavior classification of broiler chickens based on deep neural networks', venue: 'Computers and Electronics in Agriculture', detail: '180: 105863', doi: '10.1016/j.compag.2020.105863' },
  { year: 2021, authors: ['Zheng Haikun', 'Zhang Tiemin', 'Fang Cheng', 'Zeng Jiayuan', 'Yang Xiuli'], title: 'Design and Implementation of Poultry Farming Information Management System Based on Cloud Database', venue: 'Animals', detail: '11(3): 900', doi: '10.3390/ani11030900' },
  { year: 2019, conf: true, authors: [], title: 'Poultry Farming Information Management System Based on Cloud Database', venue: 'Animal Environment and Welfare (International Conference Proceedings)', detail: '', doi: '' },
];

// ---- 专利与软件著作权 ----
// 2026-12-20 按登记信息重新录入。名称、专利号 / 登记号取自负责人的师资页
// （广东海洋大学机械与能源工程学院官网 https://www.gdou.edu.cn/jnxy/info/1054/2376.htm ，2024-09-02 发布），
// 并与专利著录数据逐条对照过；专利号写入时会校验申请号的校验位，写错构建会报错。
// date 是申请日；专利按申请日由新到旧排列，软著按登记号先后排列。
// 软著的登记日期以证书为准，未查到时不写 date。
// 师资页注明这是「部分专利及软件著作权」。补充时以证书或登记信息为准，不要凭印象填写。
// type：inv 授权发明专利（ZL 开头的专利号）、util 授权实用新型（暂无记录）、
//       app 已公开的发明专利申请（CN 开头的申请号）、sw 软件著作权（登记号）。
const PATENTS = [
  // 授权发明专利。「可见光与红外相机…」「一种畜禽养殖场中…」「基于云服务的…」三件的授权公告日已核对；
  // 其余三件按师资页的 ZL 记法归为已授权，授权公告日待核对（见 REPLACE-CHECKLIST.md 第 5 节）
  { type: 'inv', zh: '可见光与红外相机融合式种鸡参数测定仪及柔性夹持器', en: 'Breeder chicken parameter measuring instrument with fused visible-light and infrared cameras, and flexible gripper', id: 'ZL202211197365.9', date: '2022.09.29' },
  { type: 'inv', zh: '种鸡性能参数智能测定仪及测量方法', en: 'Intelligent measuring instrument and measuring method for breeder chicken performance parameters', id: 'ZL202110612654.X', date: '2021.06.02' },
  { type: 'inv', zh: '一种基于深度学习的家禽姿态检测方法和系统', en: 'Poultry posture detection method and system based on deep learning', id: 'ZL202110095821.8', date: '2021.01.25' },
  { type: 'inv', zh: '一种基于语义分割的家禽姿态监测方法和系统', en: 'Poultry posture monitoring method and system based on semantic segmentation', id: 'ZL202110095536.6', date: '2021.01.25' },
  { type: 'inv', zh: '一种畜禽养殖场中基于多模态信息融合的方法', en: 'Multi-modal information fusion method for livestock and poultry farms', id: 'ZL201911200799.8', date: '2019.11.29' },
  { type: 'inv', zh: '基于云服务的畜禽养殖智能化信息管理系统及方法', en: 'Intelligent information management system and method for livestock and poultry farming based on cloud services', id: 'ZL201911149969.4', date: '2019.11.21' },
  // 已公开发明专利申请（师资页注明「已公开」，未记为授权）
  { type: 'app', zh: '基于红外特征提取的鸡胫骨测量方法、系统、设备及介质', en: 'Chicken tibia measurement method, system, equipment and medium based on infrared feature extraction', id: 'CN202210778212.7', date: '2022.06.30' },
  // 软件著作权
  { type: 'sw', zh: '畜禽养殖智能化信息管理系统V1.0', en: 'Intelligent information management system for livestock and poultry farming V1.0', id: '2019SR0335108' },
  { type: 'sw', zh: '畜禽养殖场生产参数监测系统V1.0', en: 'Production parameter monitoring system for livestock and poultry farms V1.0', id: '2019SR0709385' },
  { type: 'sw', zh: '家禽养殖场环境信息监测系统V1.0', en: 'Environmental information monitoring system for poultry farms V1.0', id: '2019SR1415932' },
  { type: 'sw', zh: '笼养鸡健康状态检测软件V1.0', en: 'Caged chicken health status detection software V1.0', id: '2020SR0271539' },
  { type: 'sw', zh: '畜禽个体精准管理系统V1.0', en: 'Precision management system for individual livestock and poultry V1.0', id: '2020SR0578218' },
  { type: 'sw', zh: '华农大种鸡性能检测软件', en: 'South China Agricultural University breeder chicken performance detection software', id: '2021SR0291730' },
  { type: 'sw', zh: '家禽三维体尺数据采集与算法调试系统V1.0', en: 'Poultry 3D body measurement data acquisition and algorithm debugging system V1.0', id: '2023SR0346735' },
  {
    type: 'sw', zh: ROPEWAY_SOFTWARE.title.zh, en: ROPEWAY_SOFTWARE.title.en,
    id: '2026SR0255882', date: '2026.02.09', labOnly: true,
  },
];

// 首页代表性成果：按展示顺序列 DOI，不依赖论文在名册中的下标。
const FEATURED_CATALOG = PUBLICATIONS.concat(MA_SHANK_2024);
const FEATURED = [
  '10.1016/j.atech.2026.102641',
  '10.1016/j.compag.2025.110232',
  '10.1016/j.compag.2022.106989',
  '10.1016/j.compag.2026.112333',
  MA_SHANK_2024.doi,
  '10.1016/j.compag.2025.111191',
].map(function (doi) {
  const paper = FEATURED_CATALOG.find(p => p.doi === doi);
  if (!paper) throw new Error('首页代表性成果缺少题录：' + doi);
  return paper;
});

// ---- 团队风采（gallery.html 的照片网格；现为占位，照片到位后替换 img 与说明） ----
// img：横图或方图均可，建议放 images/life/。
// date（可选）：YYYY-MM-DD，未定的部分写 XX；有日期时显示在说明旁。
// feature: true（可选）：同时有 date 的照片会进入首页「最新动态」轮播，标题用说明文字，
//   链接到 gallery.html#life-<序号>。序号是照片在这个数组里从 0 数起的位置，增删照片后会变。
// 第 1、6 张是轮播里的占位。
const TEAM_LIFE = [
  { img: 'images/photo-slot.svg', zh: '实验室场景（占位）', en: 'Lab scene (placeholder)', date: '2026-XX-XX', feature: true },
  { img: 'images/photo-slot.svg', zh: '实验设备（占位）', en: 'Experiment equipment (placeholder)' },
  { img: 'images/photo-slot.svg', zh: '养鸡场实验基地（占位）', en: 'Poultry farm experiment site (placeholder)' },
  { img: 'images/photo-slot.svg', zh: '田间试验（占位）', en: 'Field experiment (placeholder)' },
  { img: 'images/photo-slot.svg', zh: '学术讨论（占位）', en: 'Group discussion (placeholder)' },
  { img: 'images/photo-slot.svg', zh: '团建活动（占位）', en: 'Team building (placeholder)', date: '2026-XX-XX', feature: true },
];

// 论文在成果页上的锚点 id：DOI 转成小写字母、数字和连字符。
// 例：10.1016/j.compag.2025.110232 → pub-10-1016-j-compag-2025-110232
const pubAnchorId = function (doi) {
  return 'pub-' + String(doi).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
};

// ---- 开放资源（resources.html）----
// 目前没有可公开的真实资源，保持为空数组，页面的三个分区都显示「整理中」的空状态卡。
// 新增资源时照下面的示例在数组里加对象，再运行 node build.mjs；写错时构建会报错并指出是第几条、哪个字段。
// 数据文件本身不要放在本站：国内可用科学数据银行 ScienceDB，国际可用 Zenodo（两者都能申请数据集 DOI），代码放 GitHub。
const RESOURCES = [
  // 【示例，不生效】
  // {
  //   id: 'poultry-pose-dataset',                 // 必填：小写字母、数字、连字符，且唯一；页面锚点是 res-<id>
  //   kind: 'dataset',                            // 必填：'dataset' | 'code' | 'tool'，决定卡片所在的分区和类型标签
  //   name: { zh: '家禽姿态数据集', en: 'Poultry Pose Dataset' },
  //   summary: { zh: '一两句话说明内容与用途。', en: 'One or two sentences on what it contains and what it is for.' },
  //   img: 'images/resources/poultry-pose.jpg',   // 可选：卡片顶部的 16:9 图片，必须放在 images/ 下
  //   facts: [                                    // 可选：数据类型、规模、标注、采集场景等，卡片上按两列显示
  //     { label: { zh: '数据类型', en: 'Data type' }, value: { zh: '图像', en: 'Images' } },
  //     { label: { zh: '采集场景', en: 'Setting' }, value: '也可直接写字符串' },
  //   ],
  //   status: 'open',                             // 必填：'open'（可下载）| 'request'（申请获取）| 'soon'（即将开放）
  //   license: 'CC BY 4.0',                       // status 为 open 时必填，例如 'CC BY 4.0'、'CC BY-NC 4.0'
  //   links: [                                     // 可选：下载、GitHub、数据集 DOI 等；url 必须是 https 地址
  //     { label: 'Download', url: 'https://doi.org/10.xxxx/xxxxx' },
  //     { label: 'GitHub', url: 'https://github.com/user/repo' },
  //   ],
  //   papers: ['10.1016/j.compag.2025.110232'],   // 可选：相关论文的 DOI，必须是 PUBLICATIONS 里已有的；卡片据此给出「相关论文」链接和「引用」按钮
  //   version: '1.0',                             // 可选：版本号
  //   updated: '2026-06',                         // 可选：更新年月，写 YYYY-MM
  //   highlight: { img: 'images/resources/poultry-pose.jpg', date: '2026-06-15' },   // 可选：进入首页「最新动态」轮播（写法同论文的 highlight）
  // },
];

// ---- 首页「代表性成果」卡片的补充信息，按 DOI 作键；img 和 summary 都可选 ----
// img：卡片顶部的 16:9 缩略图（站内路径，建议放 images/feat/）。
// summary：标题下的一句话说明 { zh, en }，建议不超过 40 个汉字。
//   说明只依据论文的官方摘要（Crossref / OpenAlex）起草；查不到摘要的论文不写，不凭题目猜测内容。
//   页面上默认带「待负责人确认」占位标记；负责人确认后在这一条里加上 confirmed: true，标记消失。
const FEATURED_NOTES = {
  '10.1016/j.atech.2026.102641': {
    summary: {
      zh: '融合可见光与红外图像，用 SegFormer 语义分割非接触测量活鸡跖骨长度。',
      en: 'Measures shank length in live chickens without contact by fusing visible and infrared images in a SegFormer segmentation model.',
    },
  },
};

// ---- 首页「最新动态」轮播的数据来源 ----
// FEED_SOURCES 是来源注册表，每种类型一项：
//   type       类型标识（手动条目用它指定类型）
//   label      幻灯片左上角的类型小标签（中英文）
//   collect()  把这一来源里有配图的条目转成统一格式 { type, date, img, title: { zh, en }, href }；
//              不进轮播的条目返回 null，会被跳过
// 各来源与下方的 FEED_EXTRA 汇总后按日期倒序，最多显示 6 条；一条都没有时首页不显示这一区块。
// 以后增加新的来源类型，只需在这里加一项，轮播代码不用改。
// date 写 YYYY-MM-DD，未定的部分写 XX；href 只能是同语言目录下的站内相对地址（如 news.html#news-0）。
const FEED_SOURCES = [
  {
    // 新闻动态：填了 img 的条目 → 新闻页对应条目（打开后自动展开）
    type: 'news', label: { zh: '新闻', en: 'News' },
    collect: function () {
      return NEWS.map(function (n, i) {
        return n.img ? { date: n.date, img: n.img, title: n.title, href: 'news.html#news-' + i, viewId: n.id } : null;
      });
    },
  },
  {
    // 团队风采：feature: true 且有 date 的照片 → 团队风采页的对应照片（打开后滚动到并高亮）
    type: 'life', label: { zh: '团队风采', en: 'Team Life' },
    collect: function () {
      return TEAM_LIFE.map(function (g, i) {
        return g.feature && g.date ? { date: g.date, img: g.img, title: { zh: g.zh, en: g.en }, href: 'gallery.html#life-' + i } : null;
      });
    },
  },
  {
    // 科研成果：带 highlight: { img, date } 的论文 → 成果页对应论文（打开后重置筛选、滚动到并高亮）
    type: 'pubs', label: { zh: '科研成果', en: 'Research' },
    collect: function () {
      return PUBLICATIONS.map(function (p) {
        if (!p.highlight) return null;
        if (!p.doi) throw new Error('带 highlight 的论文必须填写 doi，首页轮播才能链接到它：' + p.title);
        return { date: p.highlight.date, img: p.highlight.img, title: { zh: p.title, en: p.title }, href: 'publications.html#' + pubAnchorId(p.doi) };
      });
    },
  },
  {
    // 开放资源：带 highlight: { img, date } 的资源 → 开放资源页对应卡片（打开后滚动到并高亮）
    type: 'resource', label: { zh: '开放资源', en: 'Resources' },
    collect: function () {
      return RESOURCES.map(function (r) {
        return r.highlight ? { date: r.highlight.date, img: r.highlight.img, title: r.name, href: 'resources.html#res-' + r.id } : null;
      });
    },
  },
];

// 手动条目：直接按统一格式写，用来把任意站内页面放进首页轮播。
// type 填 FEED_SOURCES 里已登记的类型，幻灯片上的类型小标签取自那一项的 label；
// 需要新的标签时，在 FEED_SOURCES 里加一项（collect 返回空数组即可）。
// 示例（去掉行首的 // 即生效）：
// { type: 'life', date: '2026-09-10', img: 'images/life/welcome.jpg', title: { zh: '2026 级迎新见面会', en: 'Welcome meeting for the 2026 cohort' }, href: 'gallery.html#life-0' },
const FEED_EXTRA = [
];

// ---- 合作与链接（页脚展示） ----
const PARTNERS = [
  { zh: '广东海洋大学', en: 'Guangdong Ocean University', url: 'https://www.gdou.edu.cn/' },
  { zh: '机械与能源工程学院', en: 'College of Mechanical & Energy Engineering', url: 'https://www.gdou.edu.cn/jnxy/' },
  { zh: '鲁汶大学 KU Leuven', en: 'KU Leuven', url: 'https://www.kuleuven.be/' },
  { zh: 'Google Scholar 学术主页', en: 'Google Scholar Profile', url: 'https://scholar.google.com/citations?user=vJF_7NgAAAAJ' },
  { zh: 'ORCID 0000-0002-3383-1877', en: 'ORCID 0000-0002-3383-1877', url: 'https://orcid.org/0000-0002-3383-1877' },
];

// ---- 内联小图标（导航/卡片/联系方式用） ----
const ICONS = {
  vision: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="3"/></svg>',
  ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="12" r="2.4"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M6.8 7.2 10 10.4M17.2 7.2 14 10.4M6.8 16.8 10 13.6M17.2 16.8 14 13.6"/></svg>',
  agri: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V9"/><path d="M12 9C12 5 9 3 5 3c0 4 3 6 7 6z"/><path d="M12 13c0-3.5 2.8-5.5 6.5-5.5C18.5 11 16 13 12 13z"/></svg>',
  poultry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="4"/><path d="M11.5 9.5 14 12"/><circle cx="16" cy="14" r="4.5"/><path d="M20 11.5l1.5-.8M14 18.5v2M17.5 18.5l1 2"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  caret: '<svg viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l4 4 4-4"/></svg>',
  team: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  gallery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.5 4.8v14.4a.8.8 0 0 0 1.2.7l11.2-7.2a.8.8 0 0 0 0-1.4L8.7 4.1a.8.8 0 0 0-1.2.7z"/></svg>',
};
