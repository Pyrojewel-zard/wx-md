import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import Notification from '../components/Notification';
import { useCopy } from '../hooks/useCopy';
import { renderMarkdown } from '../utils/render';
import {
  defaultWeeklyTrainingFormData,
  generateWeeklyTrainingMarkdown,
  WeeklyTrainingFormData,
  TrainingScheduleItem,
  HighlightSection,
  GallerySection
} from '../utils/weeklyTraining';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { themeOptions, themeColorOptions, DEFAULT_THEME_COLOR } from '../config/config';
import { ThemeType } from '../config/theme';
import ImageUploadDropzone, { UploadedAsset } from '../components/ImageUploadDropzone';

const WeeklyTrainingGeneratorInner: React.FC = () => {
  const {
    currentTheme,
    setTheme,
    getThemeConfig,
    getFontFamily,
    getFontSize,
    setPrimaryColor
  } = useTheme();
  const { copyToWechat } = useCopy();

  const [formData, setFormData] = useState<WeeklyTrainingFormData>(
    defaultWeeklyTrainingFormData
  );
  const [notification, setNotification] = useState<{
    visible: boolean;
    message: string;
    type: 'success' | 'error';
  }>({
    visible: false,
    message: '',
    type: 'success'
  });
  const [selectedThemeColor, setSelectedThemeColor] = useState<string>(DEFAULT_THEME_COLOR);
  const [customMarkdown, setCustomMarkdown] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showNotification = useCallback((message: string, type: 'success' | 'error') => {
    setNotification({ visible: true, message, type });
  }, []);

  const hideNotification = useCallback(() => {
    setNotification((prev) => ({ ...prev, visible: false }));
  }, []);

  const handleThemeChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const newTheme = event.target.value as ThemeType;
      setTheme(newTheme);
    },
    [setTheme]
  );

  const handleThemeColorChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      const color = event.target.value;
      setSelectedThemeColor(color);
    },
    []
  );

  useEffect(() => {
    setPrimaryColor(selectedThemeColor);
  }, [selectedThemeColor, setPrimaryColor]);

  const handleBasicChange = useCallback(
    (key: keyof WeeklyTrainingFormData, value: string | string[]) => {
      setFormData((prev) => ({
        ...prev,
        [key]: value
      }));
    },
    []
  );

  const handleScheduleChange = useCallback(
    (index: number, key: keyof TrainingScheduleItem, value: string) => {
      setFormData((prev) => {
        const schedule = [...prev.scheduleItems];
        schedule[index] = {
          ...schedule[index],
          [key]: value
        };
        return { ...prev, scheduleItems: schedule };
      });
    },
    []
  );

  const addScheduleItem = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      scheduleItems: [
        ...prev.scheduleItems,
        { day: '', time: '', theme: '', location: '', note: '' }
      ]
    }));
  }, []);

  const removeScheduleItem = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      scheduleItems: prev.scheduleItems.filter((_, idx) => idx !== index)
    }));
  }, []);

  const handleHighlightChange = useCallback(
    (
      index: number,
      key: keyof HighlightSection,
      value: string | string[]
    ) => {
      setFormData((prev) => {
        const highlightSections = [...prev.highlightSections];
        const section = { ...highlightSections[index] };
        section[key] = value as never;
        highlightSections[index] = section;
        return { ...prev, highlightSections };
      });
    },
    []
  );

  const addHighlightSection = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      highlightSections: [
        ...prev.highlightSections,
        { title: '', subtitle: '', description: '', image: '', extraImages: [] }
      ]
    }));
  }, []);

  const removeHighlightSection = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      highlightSections: prev.highlightSections.filter((_, idx) => idx !== index)
    }));
  }, []);

  const handleGalleryChange = useCallback(
    (index: number, key: keyof GallerySection, value: string | string[]) => {
      setFormData((prev) => {
        const gallerySections = [...prev.gallerySections];
        const section = { ...gallerySections[index] };
        section[key] = value as never;
        gallerySections[index] = section;
        return { ...prev, gallerySections };
      });
    },
    []
  );

  const addGallerySection = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      gallerySections: [
        ...prev.gallerySections,
        { title: '', description: '', images: [] }
      ]
    }));
  }, []);

  const removeGallerySection = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      gallerySections: prev.gallerySections.filter((_, idx) => idx !== index)
    }));
  }, []);

  const updateStringList = useCallback(
    (key: 'reminders' | 'signatures', index: number, value: string) => {
      setFormData((prev) => {
        const list = [...prev[key]];
        list[index] = value;
        return {
          ...prev,
          [key]: list
        };
      });
    },
    []
  );

  const addToStringList = useCallback((key: 'reminders' | 'signatures') => {
    setFormData((prev) => ({
      ...prev,
      [key]: [...prev[key], '']
    }));
  }, []);

  const removeFromStringList = useCallback(
    (key: 'reminders' | 'signatures', index: number) => {
      setFormData((prev) => ({
        ...prev,
        [key]: prev[key].filter((_, idx) => idx !== index)
      }));
    },
    []
  );

  const generatedMarkdown = useMemo(
    () => generateWeeklyTrainingMarkdown(formData),
    [formData]
  );

  const markdown = customMarkdown ?? generatedMarkdown;

  const renderedMarkdown = useMemo(() => {
    const theme = getThemeConfig();
    const fontFamily = getFontFamily();
    const fontSize = getFontSize();
    return renderMarkdown(markdown, theme, fontFamily, fontSize);
  }, [markdown, getThemeConfig, getFontFamily, getFontSize]);

  const handleExportMarkdown = useCallback(() => {
    const safeName = (formData.articleTitle || 'weekly-training').replace(/[\\/:*?"<>|]+/g, '_');
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeName || 'weekly-training'}.md`;
    link.click();
    URL.revokeObjectURL(url);
    showNotification('Markdown 已导出', 'success');
  }, [markdown, formData.articleTitle, showNotification]);

  const handleImportMarkdown = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleMarkdownFileChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) {
        return;
      }
      try {
        const text = await file.text();
        setCustomMarkdown(text);
        showNotification(`已导入 Markdown：${file.name}`, 'success');
      } catch (error) {
        console.error('读取 Markdown 失败', error);
        showNotification('Markdown 导入失败，请重试', 'error');
      } finally {
        event.target.value = '';
      }
    },
    [showNotification]
  );

  const handleResetMarkdown = useCallback(() => {
    setCustomMarkdown(null);
    showNotification('已恢复自动生成的 Markdown', 'success');
  }, [showNotification]);

  const handleCopy = useCallback(() => {
    const success = copyToWechat();
    if (success) {
      showNotification('已复制为微信公众号格式，快去后台粘贴吧～', 'success');
    } else {
      showNotification('复制失败，请检查浏览器权限或稍后重试', 'error');
    }
  }, [copyToWechat, showNotification]);

  return (
    <div className="generator-container">
      <Notification
        visible={notification.visible}
        message={notification.message}
        type={notification.type}
        onClose={hideNotification}
      />

      <header className="generator-header">
        <div>
          <h1>周常训练推送生成器</h1>
          <p>填写表单即可自动生成微信公众号排版，支持一键复制</p>
        </div>
        <div className="header-actions">
          <div className="theme-switcher">
            <label htmlFor="theme-select">排版样式</label>
            <select
              id="theme-select"
              value={currentTheme}
              onChange={handleThemeChange}
            >
              {themeOptions.map((option) => (
                <option key={option.value} value={option.value} title={option.desc}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="theme-switcher">
            <label htmlFor="theme-color-select">主题色</label>
            <select
              id="theme-color-select"
              value={selectedThemeColor}
              onChange={handleThemeColorChange}
            >
              {themeColorOptions.map((option) => (
                <option key={option.value} value={option.value} title={option.desc}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <button className="copy-button" onClick={handleCopy}>
            复制微信公众号格式
          </button>
          <button
            type="button"
            className="ghost-button"
            onClick={handleExportMarkdown}
          >
            导出 Markdown
          </button>
          <button
            type="button"
            className="ghost-button"
            onClick={handleImportMarkdown}
          >
            导入 Markdown
          </button>
          {customMarkdown && (
            <>
              <button
                type="button"
                className="ghost-button"
                onClick={handleResetMarkdown}
              >
                恢复自动生成
              </button>
              <span className="import-indicator">当前预览为导入 Markdown</span>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.txt,text/markdown"
            style={{ display: 'none' }}
            onChange={handleMarkdownFileChange}
          />
        </div>
      </header>

      <main className="generator-content">
        <section className="generator-form">
          <form className="form-sections">
            <fieldset>
              <legend>基础信息</legend>
              <div className="form-grid">
                <label>
                  <span>推送主标题</span>
                  <input
                    type="text"
                    value={formData.articleTitle}
                    onChange={(event) =>
                      handleBasicChange('articleTitle', event.target.value)
                    }
                    placeholder="如：周常训练｜秋季第一弹"
                  />
                </label>
                <label>
                  <span>期号 / 标签</span>
                  <input
                    type="text"
                    value={formData.issueLabel}
                    onChange={(event) =>
                      handleBasicChange('issueLabel', event.target.value)
                    }
                    placeholder="如：2025 秋季 · 第 1 期"
                  />
                </label>
                <label>
                  <span>日期范围</span>
                  <input
                    type="text"
                    value={formData.dateLabel}
                    onChange={(event) =>
                      handleBasicChange('dateLabel', event.target.value)
                    }
                    placeholder="如：2025.11.03 - 2025.11.09"
                  />
                </label>
                <label>
                  <span>地点 / 小标题</span>
                  <input
                    type="text"
                    value={formData.locationLabel}
                    onChange={(event) =>
                      handleBasicChange('locationLabel', event.target.value)
                    }
                    placeholder="如：校田径训练场"
                  />
                </label>
              </div>
              <label>
                <span>封面图地址</span>
                <div className="input-upload-row">
                  <input
                    type="url"
                    value={formData.heroImage}
                    onChange={(event) =>
                      handleBasicChange('heroImage', event.target.value)
                    }
                    placeholder="输入一张封面图链接"
                  />
                  <ImageUploadDropzone
                    variant="compact"
                    helperText="上传"
                    onUpload={(assets: UploadedAsset[]) => {
                      if (!assets.length) return;
                      handleBasicChange('heroImage', assets[0].url);
                      showNotification(
                        assets.length > 1
                          ? `封面图上传成功，已使用第 1 张（共 ${assets.length} 张）`
                          : '封面图上传成功，已填入链接',
                        'success'
                      );
                    }}
                    onError={(error) => showNotification(error.message, 'error')}
                  />
                </div>
              </label>
              <label>
                <span>封面图文字说明</span>
                <input
                  type="text"
                  value={formData.heroCaption}
                  onChange={(event) =>
                    handleBasicChange('heroCaption', event.target.value)
                  }
                  placeholder="如：傍晚的训练场"
                />
              </label>
              <label>
                <span>开场导语</span>
                <textarea
                  rows={4}
                  value={formData.introduction}
                  onChange={(event) =>
                    handleBasicChange('introduction', event.target.value)
                  }
                  placeholder="简要介绍本周训练亮点、氛围或最新消息"
                />
              </label>
            </fieldset>

            <fieldset>
              <legend>温馨提示</legend>
              {formData.reminders.map((item, index) => (
                <div className="list-item" key={`reminder-${index}`}>
                  <input
                    type="text"
                    value={item}
                    onChange={(event) =>
                      updateStringList('reminders', index, event.target.value)
                    }
                    placeholder="提示内容，如：请提前 15 分钟到场完成热身"
                  />
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => removeFromStringList('reminders', index)}
                    aria-label="删除提示"
                  >
                    删除
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="ghost-button"
                onClick={() => addToStringList('reminders')}
              >
                + 添加温馨提示
              </button>
            </fieldset>

            <fieldset>
              <legend>训练安排</legend>
              <label>
                <span>训练安排概览</span>
                <textarea
                  rows={3}
                  value={formData.scheduleSummary}
                  onChange={(event) =>
                    handleBasicChange('scheduleSummary', event.target.value)
                  }
                  placeholder="如：核心训练围绕体能提升与专项技术巩固展开..."
                />
              </label>
              <div className="schedule-list">
                {formData.scheduleItems.map((item, index) => (
                  <div className="schedule-item" key={`schedule-${index}`}>
                    <div className="schedule-grid">
                      <label>
                        <span>日期</span>
                        <input
                          type="text"
                          value={item.day}
                          onChange={(event) =>
                            handleScheduleChange(index, 'day', event.target.value)
                          }
                          placeholder="如：周二"
                        />
                      </label>
                      <label>
                        <span>时间</span>
                        <input
                          type="text"
                          value={item.time}
                          onChange={(event) =>
                            handleScheduleChange(index, 'time', event.target.value)
                          }
                          placeholder="如：19:00-21:00"
                        />
                      </label>
                      <label>
                        <span>训练主题</span>
                        <input
                          type="text"
                          value={item.theme}
                          onChange={(event) =>
                            handleScheduleChange(index, 'theme', event.target.value)
                          }
                          placeholder="如：耐力间歇跑 + 核心力量"
                        />
                      </label>
                      <label>
                        <span>地点 / 备注</span>
                        <input
                          type="text"
                          value={item.location}
                          onChange={(event) =>
                            handleScheduleChange(index, 'location', event.target.value)
                          }
                          placeholder="如：田径场"
                        />
                      </label>
                      <label>
                        <span>补充说明</span>
                        <input
                          type="text"
                          value={item.note || ''}
                          onChange={(event) =>
                            handleScheduleChange(index, 'note', event.target.value)
                          }
                          placeholder="如：主教练李明"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => removeScheduleItem(index)}
                    >
                      删除本条
                    </button>
                  </div>
                ))}
              </div>
              <button type="button" className="ghost-button" onClick={addScheduleItem}>
                + 添加一条训练安排
              </button>
            </fieldset>

            <fieldset>
              <legend>赛事 & 特别内容</legend>
              {formData.highlightSections.map((section, index) => (
                <div className="card-section" key={`highlight-${index}`}>
                  <div className="form-grid">
                    <label>
                      <span>段落标题</span>
                      <input
                        type="text"
                        value={section.title}
                        onChange={(event) =>
                          handleHighlightChange(index, 'title', event.target.value)
                        }
                        placeholder="如：赛事捷报"
                      />
                    </label>
                    <label>
                      <span>副标题 / 标签</span>
                      <input
                        type="text"
                        value={section.subtitle || ''}
                        onChange={(event) =>
                          handleHighlightChange(index, 'subtitle', event.target.value)
                        }
                        placeholder="如：2025 西湖半马"
                      />
                    </label>
                  </div>
                  <label>
                    <span>引用 / 强调语句</span>
                    <input
                      type="text"
                      value={section.emphasis || ''}
                      onChange={(event) =>
                        handleHighlightChange(index, 'emphasis', event.target.value)
                      }
                      placeholder="如：队员感言、金句等"
                    />
                  </label>
                  <label>
                    <span>正文描述</span>
                    <textarea
                      rows={4}
                      value={section.description}
                      onChange={(event) =>
                        handleHighlightChange(index, 'description', event.target.value)
                      }
                      placeholder="描述本段内容，如比赛战报、队员故事等"
                    />
                  </label>
                  <label>
                    <span>主图地址</span>
                    <div className="input-upload-row">
                      <input
                        type="url"
                        value={section.image || ''}
                        onChange={(event) =>
                          handleHighlightChange(index, 'image', event.target.value)
                        }
                        placeholder="插入一张展示图片"
                      />
                      <ImageUploadDropzone
                        variant="compact"
                        helperText="上传"
                        onUpload={(assets: UploadedAsset[]) => {
                          if (!assets.length) return;
                          handleHighlightChange(index, 'image', assets[0].url);
                          showNotification(
                            assets.length > 1
                              ? `主图已更新，检测到 ${assets.length} 张，仅使用第 1 张`
                              : '主图上传成功',
                            'success'
                          );
                        }}
                        onError={(error) => showNotification(error.message, 'error')}
                      />
                    </div>
                  </label>
                  <label>
                    <span>更多图片（多张请换行填写链接）</span>
                    <div className="field-upload-stack">
                      <textarea
                        rows={3}
                        value={(section.extraImages || []).join('\n')}
                        onChange={(event) =>
                          handleHighlightChange(
                            index,
                            'extraImages',
                            event.target.value
                              .split('\n')
                              .map((item) => item.trim())
                              .filter(Boolean)
                          )
                        }
                        placeholder="每行一个图片地址"
                      />
                      <ImageUploadDropzone
                        onUpload={(assets: UploadedAsset[]) => {
                          if (!assets.length) return;
                          const urls = assets.map((asset) => asset.url);
                          setFormData((prev) => {
                            const highlightSections = [...prev.highlightSections];
                            const target = { ...highlightSections[index] };
                            const existing = target.extraImages ?? [];
                            target.extraImages = [...existing, ...urls];
                            highlightSections[index] = target;
                            return { ...prev, highlightSections };
                          });
                          showNotification(
                            `已新增 ${urls.length} 张图片到更多图片`,
                            'success'
                          );
                        }}
                        onError={(error) => showNotification(error.message, 'error')}
                        helperText="拖拽或点击上传，自动追加到列表"
                      />
                    </div>
                  </label>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => removeHighlightSection(index)}
                  >
                    删除本段
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="ghost-button"
                onClick={addHighlightSection}
              >
                + 添加赛事 / 特别内容
              </button>
            </fieldset>

            <fieldset>
              <legend>训练掠影</legend>
              {formData.gallerySections.map((section, index) => (
                <div className="card-section" key={`gallery-${index}`}>
                  <label>
                    <span>分组标题</span>
                    <input
                      type="text"
                      value={section.title}
                      onChange={(event) =>
                        handleGalleryChange(index, 'title', event.target.value)
                      }
                      placeholder="如：训练日常"
                    />
                  </label>
                  <label>
                    <span>简要描述</span>
                    <textarea
                      rows={3}
                      value={section.description || ''}
                      onChange={(event) =>
                        handleGalleryChange(index, 'description', event.target.value)
                      }
                      placeholder="介绍这一组照片的场景或亮点"
                    />
                  </label>
                  <label>
                    <span>图片列表（每行一个链接）</span>
                    <div className="field-upload-stack">
                      <textarea
                        rows={3}
                        value={(section.images || []).join('\n')}
                        onChange={(event) =>
                          handleGalleryChange(
                            index,
                            'images',
                            event.target.value
                              .split('\n')
                              .map((item) => item.trim())
                              .filter(Boolean)
                          )
                        }
                        placeholder="支持多张图片，微信将自动按行顺序展示"
                      />
                      <ImageUploadDropzone
                        onUpload={(assets: UploadedAsset[]) => {
                          if (!assets.length) return;
                          const urls = assets.map((asset) => asset.url);
                          setFormData((prev) => {
                            const gallerySections = [...prev.gallerySections];
                            const target = { ...gallerySections[index] };
                            const existing = target.images ?? [];
                            target.images = [...existing, ...urls];
                            gallerySections[index] = target;
                            return { ...prev, gallerySections };
                          });
                          showNotification(
                            `已添加 ${urls.length} 张图片至当前分组`,
                            'success'
                          );
                        }}
                        onError={(error) => showNotification(error.message, 'error')}
                        helperText="拖拽或点击上传多张图片"
                      />
                    </div>
                  </label>
                  <label>
                    <span>图片说明文本</span>
                    <textarea
                      rows={2}
                      value={section.caption || ''}
                      onChange={(event) =>
                        handleGalleryChange(index, 'caption', event.target.value)
                      }
                      placeholder="可选：为整组图片添加说明文字"
                    />
                  </label>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => removeGallerySection(index)}
                  >
                    删除本组
                  </button>
                </div>
              ))}
              <button type="button" className="ghost-button" onClick={addGallerySection}>
                + 添加训练掠影分组
              </button>
            </fieldset>

            <fieldset>
              <legend>收尾信息</legend>
              <label>
                <span>结尾引用语</span>
                <textarea
                  rows={2}
                  value={formData.closingRemark}
                  onChange={(event) =>
                    handleBasicChange('closingRemark', event.target.value)
                  }
                  placeholder="如：持续热身拉伸，保持健康训练节奏..."
                />
              </label>
              <label>
                <span>GIF 动图地址</span>
                <div className="input-upload-row">
                  <input
                    type="url"
                    value={formData.closingGif || ''}
                    onChange={(event) =>
                      handleBasicChange('closingGif', event.target.value)
                    }
                    placeholder="填写或上传一个 GIF，用于二维码上方展示"
                  />
                  <ImageUploadDropzone
                    variant="compact"
                    helperText="上传"
                    onUpload={(assets: UploadedAsset[]) => {
                      if (!assets.length) return;
                      handleBasicChange('closingGif', assets[0].url);
                      showNotification(
                        assets.length > 1
                          ? `已使用第 1 个动图链接（共 ${assets.length} 个）`
                          : '动图上传成功，已填入链接',
                        'success'
                      );
                    }}
                    onError={(error) => showNotification(error.message, 'error')}
                  />
                </div>
              </label>
              <label>
                <span>二维码图片地址</span>
                <div className="input-upload-row">
                  <input
                    type="url"
                    value={formData.qrImage}
                    onChange={(event) =>
                      handleBasicChange('qrImage', event.target.value)
                    }
                    placeholder="上传二维码图片链接"
                  />
                  <ImageUploadDropzone
                    variant="compact"
                    helperText="上传"
                    onUpload={(assets: UploadedAsset[]) => {
                      if (!assets.length) return;
                      handleBasicChange('qrImage', assets[0].url);
                      showNotification(
                        assets.length > 1
                          ? `二维码上传成功，已使用第 1 张（共 ${assets.length} 张）`
                          : '二维码上传成功，已填入链接',
                        'success'
                      );
                    }}
                    onError={(error) => showNotification(error.message, 'error')}
                  />
                </div>
              </label>
              <div className="signature-section">
                <span className="signature-section__label">署名信息</span>
                {(formData.signatures || []).map((item, index) => (
                  <div className="list-item" key={`signature-${index}`}>
                    <input
                      type="text"
                      value={item}
                      onChange={(event) =>
                        updateStringList('signatures', index, event.target.value)
                      }
                      placeholder="如：文案 | 莫紫萱"
                    />
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => removeFromStringList('signatures', index)}
                    >
                      删除
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="ghost-button"
                  onClick={() => addToStringList('signatures')}
                >
                  + 添加署名
                </button>
              </div>
            </fieldset>
          </form>
        </section>

        <section className="generator-preview">
          <div className="preview-wrapper">
            <div
              className="markdown-preview"
              dangerouslySetInnerHTML={{ __html: renderedMarkdown }}
            />
          </div>
        </section>
      </main>
    </div>
  );
};

const WeeklyTrainingGenerator: React.FC = () => {
  return (
    <ThemeProvider>
      <WeeklyTrainingGeneratorInner />
    </ThemeProvider>
  );
};

export default WeeklyTrainingGenerator;

