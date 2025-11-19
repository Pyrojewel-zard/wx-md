import COS from 'cos-js-sdk-v5';
import imageConfig from '../../config_image.json';

const REQUIRED_FIELDS = ['bucket', 'region'] as const;
type RequiredField = (typeof REQUIRED_FIELDS)[number];

interface UploadResponse {
  url: string;
  key: string;
  markdown: string;
}

const isConfigValid = (): boolean => {
  return REQUIRED_FIELDS.every((field: RequiredField) => Boolean(imageConfig?.[field]));
};

const normalizeProtocol = (protocol: string | undefined, includeSlashes = true): string => {
  const fallback = includeSlashes ? 'https://' : 'https:';

  if (!protocol) return fallback;

  if (includeSlashes) {
    if (protocol.includes('://')) return protocol;
    if (protocol.endsWith('://')) return protocol;
    if (protocol.endsWith(':')) return `${protocol}//`;
    return `${protocol}://`;
  }

  if (protocol.endsWith(':')) return protocol;
  if (protocol.includes('://')) return protocol.split('://')[0] + ':';
  return `${protocol}:`;
};

const getBaseDomain = (): string => {
  const protocol = normalizeProtocol(imageConfig.protocol);
  if (imageConfig.customDomain) {
    const trimmed = String(imageConfig.customDomain).trim().replace(/\/+$/, '');
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return `${protocol}${trimmed}`;
  }
  return `${protocol}${imageConfig.bucket}.cos.${imageConfig.region}.myqcloud.com`;
};

const formatStoragePath = (file: File): string => {
  const template = imageConfig.storagePath || '';
  const now = new Date();
  const pad = (value: number): string => String(value).padStart(2, '0');
  const sanitizedOriginalName = sanitizeFileName(file.name);
  const fallbackName = sanitizeFileName(`${Date.now()}-${file.name}`);

  const map: Record<string, string> = {
    '${yyyy}': String(now.getFullYear()),
    '${MM}': pad(now.getMonth() + 1),
    '${dd}': pad(now.getDate()),
    '${hh}': pad(now.getHours()),
    '${mm}': pad(now.getMinutes()),
    '${ss}': pad(now.getSeconds()),
    '${fileName}': sanitizedOriginalName,
  };

  const replaced = Object.entries(map).reduce((acc, [token, value]) => {
    const escapedToken = token.replace(/[$^{}/\\.*+?()[\]|]/g, '\\$&');
    return acc.replace(new RegExp(escapedToken, 'g'), value);
  }, template);

  const normalized = replaced.replace(/^\//, '');
  if (!normalized) {
    return fallbackName;
  }

  if (normalized.endsWith('/')) {
    return `${normalized}${fallbackName}`;
  }

  const hasExtension = /\.[a-zA-Z0-9]+$/.test(normalized);
  return hasExtension ? normalized : `${normalized}/${fallbackName}`;
};

const sanitizeFileName = (value: string): string => {
  return value
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-zA-Z0-9_\-.]/g, '')
    .toLowerCase();
};

const cosClient = isConfigValid() && imageConfig.secretId && imageConfig.secretKey
  ? new COS({
    SecretId: imageConfig.secretId,
    SecretKey: imageConfig.secretKey,
    Protocol: normalizeProtocol(imageConfig.protocol, false),
  })
  : null;

export const uploadImageToCOS = async (file: File): Promise<UploadResponse> => {
  if (!isConfigValid()) {
    throw new Error('COS 配置缺少 bucket 或 region，请检查 config_image.json。');
  }

  if (!cosClient) {
    throw new Error('COS 未正确初始化，请确认已经配置有效的 SecretId 与 SecretKey。');
  }

  const key = formatStoragePath(file);

  const url = await new Promise<string>((resolve, reject) => {
    cosClient.putObject(
      {
        Bucket: imageConfig.bucket,
        Region: imageConfig.region,
        Key: key,
        Body: file,
      },
      (err) => {
        if (err) {
          reject(err);
          return;
        }

        const baseDomain = getBaseDomain();
        const finalUrl = `${baseDomain}/${key}`;
        resolve(finalUrl);
      }
    );
  });

  const markdown = imageConfig.generateMarkdownLink === false
    ? url
    : `![${file.name}](${url})`;

  return {
    url,
    key,
    markdown,
  };
};

