'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, useTransition } from 'react';
import {
  Upload,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  Loader2,
  ImageIcon,
  Film,
  ExternalLink,
} from 'lucide-react';
import { saveWork, deleteWork } from '@/app/admin/works/actions';
import { TagInput, type TagInputHandle } from './label-input';
import type { LabelLibrary } from '@/lib/admin-labels';
import type { PortfolioWork, WorkAsset } from '@/lib/works-types';
import { IMAGE_ACCEPT } from '@/lib/image-upload';
export function WorkEditor({
  initial,
  library,
}: {
  initial: PortfolioWork;
  library: LabelLibrary;
}) {
  const [work, setWork] = useState(initial);
  const tagInput = useRef<TagInputHandle>(null);
  const categoryInput = useRef<TagInputHandle>(null);
  const [dirty, setDirty] = useState(false),
    [message, setMessage] = useState(''),
    [error, setError] = useState('');
  const [uploading, setUploading] = useState(''),
    [progress, setProgress] = useState(0),
    [drag, setDrag] = useState(false);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadLock = useRef(false);
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  function change(patch: Partial<PortfolioWork>) {
    setWork((value) => ({ ...value, ...patch }));
    setDirty(true);
    setMessage('');
  }
  async function persist(status: 'draft' | 'published') {
    if (uploadLock.current || pending) return;
    const committedTags = tagInput.current?.commit();
    const committedCategories = categoryInput.current?.commit();
    if (committedTags === null || committedCategories === null) return;
    setError('');
    setMessage('');
    startTransition(async () => {
      const result = await saveWork({
        ...work,
        status,
        links: work.links
          .filter((link) => link.label.trim() || link.url.trim())
          .map((link) => ({ ...link, label: link.label.trim() || 'View project' })),
        skills: committedTags ?? work.skills,
        categories:
          committedCategories ?? (work.categories?.length ? work.categories : [work.category]),
        category: committedCategories?.[0] ?? work.category,
        assets: work.assets.map(({ id, alt }) => ({ id, alt })),
        revision: work.updated_at,
      });
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.work) {
        setWork(result.work);
        setDirty(false);
        setMessage(status === 'published' ? 'Your project is published.' : 'Your draft is saved.');
      }
    });
  }
  function uploadFile(file: File): Promise<{ asset: WorkAsset; revision: string }> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/works/upload');
      xhr.responseType = 'json';
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
      };
      xhr.onload = () =>
        xhr.status >= 200 && xhr.status < 300
          ? resolve(xhr.response)
          : reject(new Error(xhr.response?.error || 'Upload failed. Try again.'));
      xhr.onerror = () => reject(new Error('The connection was interrupted. Try uploading again.'));
      const body = new FormData();
      body.set('workId', work.id);
      body.set('file', file);
      xhr.send(body);
    });
  }
  async function upload(files: File[]) {
    if (uploadLock.current || pending) return;
    uploadLock.current = true;
    setError('');
    setMessage('');
    try {
      if (work.assets.length + files.length > 12)
        throw new Error('Choose up to 12 attachments per project.');
      for (const file of files) {
        const video =
          file.type.startsWith('video/') || /\.(mp4|webm|mov|avi|mkv)$/i.test(file.name);
        if (file.size > (video ? 20 : 10) * 1024 * 1024)
          throw new Error(
            `${file.name}: choose ${video ? 'a video under 20 MB' : 'an image under 10 MB'}.`,
          );
        setUploading(file.name);
        setProgress(0);
        const result = await uploadFile(file);
        setWork((value) => ({
          ...value,
          assets: [...value.assets, result.asset],
          updated_at: result.revision,
        }));
        setDirty(true);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      uploadLock.current = false;
      setUploading('');
      setProgress(0);
      if (fileInput.current) fileInput.current.value = '';
    }
  }
  function move(index: number, offset: number) {
    const assets = [...work.assets];
    [assets[index], assets[index + offset]] = [assets[index + offset], assets[index]];
    change({ assets });
  }
  const busy = pending || !!uploading;
  return (
    <div className="work-editor">
      <Link href="/admin/works" className="text-link">
        All my works
      </Link>
      <div className="admin-heading">
        <div>
          <span className="eyebrow">BUILD YOUR PORTFOLIO</span>
          <h1>
            {initial.title === 'Untitled project' ? 'Add your work' : 'Edit your work'}
            <span className="accent">.</span>
          </h1>
          <p>A clear story, a few visuals, and a link. Start with the essentials.</p>
        </div>
        <span className={'status-badge ' + work.status}>{work.status}</span>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void persist(work.status);
        }}
      >
        <div className="work-editor-columns">
          <div>
            <section className="work-editor-panel">
              <div className="work-panel-heading">
                <h2>Project details</h2>
                <p>Help a potential client understand what you made.</p>
              </div>
              <label>
                Project title
                <input
                  name="title"
                  value={work.title === 'Untitled project' ? '' : work.title}
                  onChange={(e) => change({ title: e.target.value })}
                  placeholder="Give your project a clear name"
                  required
                  minLength={2}
                  maxLength={180}
                />
              </label>
              <div className="work-field-row">
                <TagInput
                  ref={categoryInput}
                  label="Categories"
                  value={work.categories?.length ? work.categories : [work.category]}
                  onChange={(categories) =>
                    change({ categories, category: categories[0] || work.category })
                  }
                  suggestions={library.categories}
                  maxTags={8}
                  maxLength={100}
                  placeholder="Add categories: Web development, AI agents…"
                />
                <label>
                  Display order
                  <input
                    type="number"
                    name="position"
                    min={0}
                    max={10000}
                    value={work.position}
                    onChange={(e) => change({ position: Number(e.target.value) })}
                  />
                  <small>Lower numbers appear first.</small>
                </label>
              </div>
              <label>
                Project description
                <textarea
                  name="description"
                  value={work.description}
                  onChange={(e) => change({ description: e.target.value })}
                  rows={4}
                  maxLength={4000}
                  placeholder="What did you build or create? What was your contribution?"
                />
                <small>A short overview. Required when publishing.</small>
              </label>
              <label>
                The result
                <textarea
                  name="outcome"
                  value={work.outcome}
                  onChange={(e) => change({ outcome: e.target.value })}
                  rows={3}
                  maxLength={2000}
                  placeholder="What problem did it solve? What can the client or user do now?"
                />
                <small>Optional. Use real outcomes, without needing numbers.</small>
              </label>
              <TagInput
                ref={tagInput}
                label="Skills & tools"
                value={work.skills}
                onChange={(skills) => change({ skills })}
                suggestions={library.tags}
                maxTags={16}
                maxLength={80}
                placeholder="Type a tag: SEO, CMS, AI video editing…"
              />
            </section>
            <section className="work-editor-panel">
              <div className="work-panel-heading">
                <h2>Images, screenshots & videos</h2>
                <p>Upload up to 12 files. Drag to upload, then choose their order.</p>
              </div>
              <div
                className={'work-dropzone' + (drag ? ' is-dragging' : '')}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  void upload(Array.from(e.dataTransfer.files));
                }}
              >
                <Upload size={28} />
                <strong>Drop your project files here</strong>
                <span>Images up to 10 MB · common video formats up to 20 MB</span>
                <button
                  type="button"
                  className="button"
                  disabled={busy || work.assets.length >= 12}
                  onClick={() => fileInput.current?.click()}
                >
                  Choose files
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  multiple
                  accept={IMAGE_ACCEPT + ',video/*'}
                  aria-label="Upload project images or videos"
                  onChange={(e) => void upload(Array.from(e.target.files || []))}
                />
              </div>
              {uploading && (
                <div className="work-upload-progress" role="status">
                  <span>
                    <Loader2 size={16} className="spin" /> Uploading {uploading} — {progress}%
                  </span>
                  <progress value={progress} max={100} />
                </div>
              )}
              <p className="work-editor-help">
                The first image becomes the card cover. Files stay private until you save and
                publish the project. Add descriptions to explain what each image or video shows.
              </p>
              <div className="work-attachment-list">
                {work.assets.map((asset, index) => (
                  <div className="work-attachment" key={asset.id}>
                    <div className="work-attachment-preview">
                      {asset.mime === 'image/webp' ? (
                        <img src={'/work-media/' + asset.id} alt={asset.alt || asset.filename} />
                      ) : (
                        <video
                          src={'/work-media/' + asset.id}
                          controls
                          preload="metadata"
                          playsInline
                          aria-label={asset.filename}
                        />
                      )}
                    </div>
                    <div className="work-attachment-fields">
                      <span className="work-attachment-name">
                        {asset.mime === 'image/webp' ? <ImageIcon size={15} /> : <Film size={15} />}{' '}
                        {asset.filename}
                      </span>
                      <label>
                        Description for attachment {index + 1}
                        <input
                          value={asset.alt}
                          maxLength={300}
                          onChange={(e) =>
                            change({
                              assets: work.assets.map((a) =>
                                a.id === asset.id ? { ...a, alt: e.target.value } : a,
                              ),
                            })
                          }
                          placeholder="Describe this image, screenshot, or video"
                        />
                      </label>
                      <div className="work-attachment-actions">
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={'Move attachment ' + (index + 1) + ' up'}
                          disabled={busy || index === 0}
                          onClick={() => move(index, -1)}
                        >
                          <ArrowUp size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={'Move attachment ' + (index + 1) + ' down'}
                          disabled={busy || index === work.assets.length - 1}
                          onClick={() => move(index, 1)}
                        >
                          <ArrowDown size={17} />
                        </button>
                        <button
                          type="button"
                          className="work-remove-link"
                          disabled={busy}
                          onClick={() =>
                            change({ assets: work.assets.filter((a) => a.id !== asset.id) })
                          }
                        >
                          <Trash2 size={15} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
          <aside>
            <section className="work-editor-panel">
              <div className="work-panel-heading">
                <h2>Project links</h2>
                <p>Live site, repository, demo, or a video hosted elsewhere.</p>
              </div>
              {work.links.map((link, index) => (
                <div className="work-link-fields" key={index}>
                  <label>
                    Link label {index + 1}
                    <input
                      value={link.label}
                      maxLength={100}
                      onChange={(e) =>
                        change({
                          links: work.links.map((l, i) =>
                            i === index ? { ...l, label: e.target.value } : l,
                          ),
                        })
                      }
                      placeholder="Live website"
                    />
                  </label>
                  <label>
                    Link URL {index + 1}
                    <input
                      value={link.url}
                      maxLength={2000}
                      onChange={(e) =>
                        change({
                          links: work.links.map((l, i) =>
                            i === index ? { ...l, url: e.target.value } : l,
                          ),
                        })
                      }
                      placeholder="https://…"
                    />
                  </label>
                  <button
                    type="button"
                    className="work-remove-link"
                    onClick={() => change({ links: work.links.filter((_, i) => i !== index) })}
                  >
                    <Trash2 size={14} />
                    Remove link
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="button"
                disabled={work.links.length >= 8}
                onClick={() => change({ links: [...work.links, { label: '', url: '' }] })}
              >
                <Plus size={16} />
                Add link
              </button>
            </section>
            <section className="work-editor-panel work-publish-note">
              <Check size={24} />
              <h3>Ready when you are.</h3>
              <p>
                Save a draft while you collect your files. Publish when you’re ready for clients to
                see it.
              </p>
              {work.status === 'published' && (
                <Link
                  href={'/works/' + work.id}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link"
                >
                  View published project <ExternalLink size={14} />
                </Link>
              )}
            </section>
          </aside>
        </div>
        <div className="work-save-bar">
          {error ? (
            <p className="work-form-error" role="alert">
              {error}
            </p>
          ) : message ? (
            <p className="work-form-success" role="status">
              {message}
            </p>
          ) : (
            <p>
              {dirty
                ? 'You have unsaved changes.'
                : work.status === 'draft'
                  ? 'Draft — only visible to you.'
                  : 'Your project is published.'}
            </p>
          )}
          <div>
            <button type="submit" className="button" disabled={busy}>
              {pending ? <Loader2 size={16} /> : null}
              {work.status === 'draft' ? 'Save draft' : 'Save changes'}
            </button>
            {work.status === 'draft' ? (
              <button
                type="button"
                className="button button-dark"
                disabled={busy}
                onClick={() => void persist('published')}
              >
                Publish project
              </button>
            ) : (
              <button
                type="button"
                className="button"
                disabled={busy}
                onClick={() => void persist('draft')}
              >
                Unpublish
              </button>
            )}
          </div>
        </div>
      </form>
      <button
        type="button"
        className="work-delete"
        disabled={busy}
        onClick={() => {
          if (!window.confirm('Delete this project and all its uploaded files?')) return;
          startTransition(async () => {
            const result = await deleteWork(work.id);
            if (result.error) setError(result.error);
            else window.location.href = '/admin/works';
          });
        }}
      >
        Delete project
      </button>
    </div>
  );
}
