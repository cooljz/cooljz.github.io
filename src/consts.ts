export const SITE_TITLE = 'cooljz';
export const SITE_SUBTITLE = '关于工具、系统机制，以及我正在研究和制作的东西。';
export const SITE_DESCRIPTION =
	'cooljz 的个人站点——记录做过的工具、验证过的想法，以及还在拆解中的问题。';
export const SITE_URL = 'https://cooljz.github.io';
export const GITHUB_USER = 'cooljz';
export const REPO_NAME = 'cooljz.github.io';
export const REPO_URL = `https://github.com/${GITHUB_USER}/${REPO_NAME}`;
export const STORAGE_PREFIX = 'cooljz-site:';

export const KIND_LABELS: Record<string, string> = {
	essay: '长文',
	note: '笔记',
	log: '折腾日志',
	experiment: '实验',
};

export const EPISTEMIC_LABELS: Record<string, { label: string; hint: string }> = {
	verified: { label: '已实测', hint: '核心结论经过实际运行、抓包或对照验证' },
	working: { label: '打磨中', hint: '阶段性记录，随后续验证和改动继续修订' },
	opinion: { label: '个人判断', hint: '基于经验的取舍与看法，不代表唯一解' },
	unverified: { label: '待验证', hint: '初步假设或思路草图，尚未完成实证' },
};

export const PROJECT_STATUS_LABELS: Record<string, { label: string; tone: 'signal' | 'accent' | 'muted' }> = {
	active: { label: '维护中', tone: 'signal' },
	shipped: { label: '已发布', tone: 'signal' },
	wip: { label: '打磨中', tone: 'accent' },
	experiment: { label: '实验品', tone: 'accent' },
	archived: { label: '已归档', tone: 'muted' },
};
