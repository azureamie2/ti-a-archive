import type { ExamSection } from '../types';

export function parseExamSection(value: string): ExamSection | null {
  const normalized = value.trim().toLowerCase().replace(/_/g, '-');
  if (normalized === 'pre-uts' || normalized === 'post-uts') {
    return normalized;
  }
  return null;
}

export function parseFrontmatter(fileContent: string): {
  metadata: Record<string, string | number | boolean>;
  content: string;
} {
  const match = fileContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    return { metadata: {}, content: fileContent };
  }

  const rawYaml = match[1];
  const content = match[2];
  const metadata: Record<string, string | number | boolean> = {};

  for (const line of rawYaml.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    let val: string | number | boolean = trimmed.slice(colonIdx + 1).trim();

    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1).replace(/\\"/g, '"');
    } else if (/^-?\d+$/.test(val)) {
      val = Number(val);
    } else if (val === 'true') {
      val = true;
    } else if (val === 'false') {
      val = false;
    }

    metadata[key] = val;
  }

  return { metadata, content };
}

export function extractFirstHeading(markdownContent: string): string {
  const h1Match = markdownContent.match(/^#\s+(.+)$/m);
  if (h1Match) return h1Match[1].trim();
  const anyHeadingMatch = markdownContent.match(/^#{1,6}\s+(.+)$/m);
  return anyHeadingMatch ? anyHeadingMatch[1].trim() : '';
}

export interface DetectedChapterMetadata {
  topicTitle?: string;
  chapterOrder?: number;
  semester?: number;
  section?: ExamSection;
}

export function parseUploadedChapterMetadata(text: string, filename: string): DetectedChapterMetadata {
  const { metadata, content } = parseFrontmatter(text);
  const result: DetectedChapterMetadata = {};

  const rawTitle = metadata.topic_title ?? metadata.title;
  if (typeof rawTitle === 'string' && rawTitle.trim()) {
    result.topicTitle = rawTitle.trim();
  } else {
    const heading = extractFirstHeading(content);
    if (heading) result.topicTitle = heading;
  }

  const rawOrder = metadata.chapter_order ?? metadata.order;
  if (typeof rawOrder === 'number' && rawOrder > 0) {
    result.chapterOrder = rawOrder;
  } else {
    const orderMatch = filename.match(/^(\d+)[-_]/);
    if (orderMatch) {
      result.chapterOrder = parseInt(orderMatch[1], 10);
    }
  }

  if (typeof metadata.semester === 'number' && metadata.semester >= 1 && metadata.semester <= 4) {
    result.semester = metadata.semester;
  }

  if (typeof metadata.section === 'string') {
    const parsedSection = parseExamSection(metadata.section);
    if (parsedSection) {
      result.section = parsedSection;
    }
  }

  return result;
}
