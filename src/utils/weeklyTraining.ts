export interface TrainingScheduleItem {
  day: string;
  time: string;
  theme: string;
  location: string;
  note?: string;
}

export interface HighlightSection {
  title: string;
  subtitle?: string;
  description: string;
  image?: string;
  extraImages?: string[];
  emphasis?: string;
}

export interface GallerySection {
  title: string;
  description?: string;
  images: string[];
  caption?: string;
}

export interface WeeklyTrainingFormData {
  articleTitle: string;
  issueLabel: string;
  dateLabel: string;
  locationLabel: string;
  heroImage: string;
  heroCaption: string;
  introduction: string;
  reminders: string[];
  scheduleSummary: string;
  scheduleItems: TrainingScheduleItem[];
  highlightSections: HighlightSection[];
  gallerySections: GallerySection[];
  closingRemark: string;
  qrImage: string;
  closingGif: string;
  signatures: string[];
}

const sanitizeMultiline = (text: string): string =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');

const buildListSection = (items: string[], heading: string): string => {
  if (!items.length) {
    return '';
  }

  const list = items.map((item) => `- ${item.trim()}`).join('\n');

  return [`### ${heading}`, list].join('\n\n');
};

const buildScheduleTable = (
  items: TrainingScheduleItem[],
  summary: string
): string => {
  if (!items.length) {
    return '';
  }

  const escapeTableCell = (value: string | undefined): string => {
    if (!value) return '-';
    return value
      .replace(/\|/g, '\\|')
      .replace(/\r?\n+/g, ' ')
      .trim() || '-';
  };

  const header = '| 日期 | 时间 | 训练主题 | 地点/备注 |\n| --- | --- | --- | --- |';
  const rows = items
    .map((item) => {
      const day = escapeTableCell(item.day);
      const time = escapeTableCell(item.time);
      const theme = escapeTableCell(item.theme);
      const location = escapeTableCell(item.location);
      const note = item.note ? escapeTableCell(item.note) : '';
      const noteContent =
        note && location !== '-'
          ? `${location} · ${note}`
          : note || location;
      return `| ${day} | ${time} | ${theme} | ${noteContent || '-'} |`;
    })
    .join('\n');

  const tableParts = ['## 本周集锦'];

  const sanitizedSummary = sanitizeMultiline(summary);
  if (sanitizedSummary) {
    tableParts.push(sanitizedSummary);
  }

  const tableContent = [header, rows].join('\n');
  tableParts.push(tableContent);

  return tableParts.join('\n\n');
};

const buildHighlightSection = (section: HighlightSection): string => {
  if (!section.title && !section.description && !section.image) {
    return '';
  }

  const parts: string[] = [`## ${section.title || '精选内容'}`];

  if (section.subtitle) {
    parts.push(`**${section.subtitle}**`);
  }

  if (section.emphasis) {
    parts.push(`> ${section.emphasis}`);
  }

  if (section.description) {
    parts.push(sanitizeMultiline(section.description));
  }

  if (section.image) {
    parts.push(`![${section.title}](${section.image})`);
  }

  if (section.extraImages?.length) {
    parts.push(
      section.extraImages
        .filter(Boolean)
        .map((imgUrl, index) => `![${section.title}-${index + 1}](${imgUrl})`)
        .join('\n\n')
    );
  }

  return parts.join('\n\n');
};

const buildGallerySection = (section: GallerySection): string => {
  if (!section.title && !section.images.length) {
    return '';
  }

  const parts: string[] = [`## ${section.title || '训练剪影'}`];

  if (section.description) {
    parts.push(section.description);
  }

  if (section.images?.length) {
    const imageBlock = section.images
      .filter(Boolean)
      .map((imgUrl, index) => `![${section.title}-${index + 1}](${imgUrl})`)
      .join('\n\n');
    parts.push(imageBlock);
  }

  if (section.caption) {
    parts.push(section.caption);
  }

  return parts.join('\n\n');
};

const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export const generateWeeklyTrainingMarkdown = (
  data: WeeklyTrainingFormData
): string => {
  const parts: string[] = [];

  if (data.articleTitle) {
    parts.push(`# ${data.articleTitle}`);
  }

  const headerMeta = [data.issueLabel, data.dateLabel, data.locationLabel]
    .filter(Boolean)
    .join(' · ');

  if (headerMeta) {
    parts.push(`> ${headerMeta}`);
  }

  if (data.heroImage) {
    parts.push(`![${data.heroCaption || data.articleTitle}](${data.heroImage})`);
  }

  if (data.introduction) {
    parts.push(sanitizeMultiline(data.introduction));
  }

  const reminders = buildListSection(data.reminders, '温馨提示');
  if (reminders) {
    parts.push(reminders);
  }

  const schedule = buildScheduleTable(data.scheduleItems, data.scheduleSummary);
  if (schedule) {
    parts.push(schedule);
  }

  if (data.highlightSections?.length) {
    data.highlightSections.forEach((section) => {
      const highlightMarkdown = buildHighlightSection(section);
      if (highlightMarkdown) {
        parts.push(highlightMarkdown);
      }
    });
  }

  if (data.gallerySections?.length) {
    data.gallerySections.forEach((section) => {
      const galleryMarkdown = buildGallerySection(section);
      if (galleryMarkdown) {
        parts.push(galleryMarkdown);
      }
    });
  }

  if (data.closingRemark) {
    parts.push(`> ${sanitizeMultiline(data.closingRemark)}`);
  }

  if (data.closingGif) {
    parts.push(`![训练动图](${data.closingGif})`);
  }

  if (data.qrImage) {
    parts.push(`![扫码关注](${data.qrImage})`);

    const signatureLines = (data.signatures || [])
      .map((line) => escapeHtml(line.trim()))
      .filter(Boolean);

    if (signatureLines.length) {
      const signatureHtml = signatureLines.join('<br />');
      parts.push(
        `<p style="text-align:center; font-size: 14px; margin: 12px 0;">${signatureHtml}</p>`
      );
    }
  }

  return parts.filter(Boolean).join('\n\n');
};

export const defaultWeeklyTrainingFormData: WeeklyTrainingFormData = {
  articleTitle: '十一月第一练',
  issueLabel: '周常训练',
  dateLabel: '11.3-11.9',
  locationLabel: '课表内容',
  heroImage: 'https://pyrojewelpicgo-1308141986.cos.ap-beijing.myqcloud.com/images/1762702728125-wechatimg2224.jpg',
  heroCaption: '用这种方式来记录长跑队的每周训练……',
  introduction:
    '用这种方式来记录长跑队的每周训练……\n秋季运动会后跑队又加入了许多新鲜血液，本期跟我们一起回顾十一月的第一练。',
  reminders: [],
  scheduleSummary:
    '概况',
  scheduleItems: [
    { day: '周三', time: '19:00', theme: '金字塔间歇训练', location: '沙河', note: '组间慢跑一圈' },
    { day: '周六上午', time: '08:00', theme: '昌平苹果文化节欢乐跑', location: 'WOMENSHISHUI', note: '哲思狐第八届高校1+1接力跑' },
    { day: '周六例训', time: '09:00', theme: '西土城例训', location: '西土城', note: '银杏叶好美呀' }
  ],
  highlightSections: [
    {
      title: 'NO.1 周三训练',
      subtitle: '沙河',
      description:
        '课表内容：金字塔间歇，组间慢跑一圈。2000m-1600m-1200m-800m-400m-800m-1200m-1600m-2000m。秋季运动会后跑队又加入了许多新鲜血液，周三训练接龙人数来到了惊人的 17 人，然而天公不作美，由于这周三是重度污染的大雾霾天，到训人数有所减少（其他 uu 在跑步机上完成了训练内容，偷偷黑练）。好多新面孔呀！',
      image: '',
      extraImages: [],
      emphasis: '十一月第一练 · 周常训练'
    },
    {
      title: 'NO.2 周六上午',
      subtitle: 'WOMENSHISHUI',
      description:
        '周六上午，何文吉、饶春意、张昌锴、朱广錡一起参加了昌平苹果文化节欢乐跑暨哲思狐第八届高校 1+1 接力跑。好可爱的奖牌！',
      image: '',
      extraImages: [],
      emphasis: ''
    },
    {
      title: 'NO.3 周六例训',
      subtitle: '西土城',
      description:
        '男生：1.6km 5-6 组，女生：1.2km 5-6 组。热身 4km，练习环节包括热身、训练中和大合影。银杏叶好美呀，全马 228 选手 ed pro 化身摄影师 + 教练。国际友人加入跑队！bushi，欢迎加入我们！',
      image: '',
      extraImages: [],
      emphasis: '银杏叶好美呀 · 训练日常'
    }
  ],
  gallerySections: [
    {
      title: '训练日常',
      description: '晚霞下的冲刺、力量房里的汗水、教练的及时纠正，记录十一月第一练。',
      images: []
    },
    {
      title: '团队合影',
      description: '周六例训和赛事中的精彩合影，国际友人加入跑队！bushi',
      images: []
    }
  ],
  closingRemark: '十一月第一练告一段落，持续热身拉伸，保持训练节奏，期待下一次的精彩表现！',
  qrImage: 'https://pyrojewelpicgo-1308141986.cos.ap-beijing.myqcloud.com/images/1762701372797-qrcode_for_gh_0ff8a52e356c_1280-1.jpg',
  closingGif: 'https://pyrojewelpicgo-1308141986.cos.ap-beijing.myqcloud.com/images/1762738175202-output.gif',
  signatures: ['文案 | 莫紫萱', '排版 | 莫紫萱', '审核 | 跑协宣传组']
};

