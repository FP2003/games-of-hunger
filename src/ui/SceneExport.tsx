import { useEffect, useState, type RefObject } from 'react';

/** Capture the full report, including content below the viewport. */
async function scenePng(node: HTMLElement): Promise<Blob> {
  const { toBlob } = await import('html-to-image');
  await document.fonts.ready;
  await Promise.all(Array.from(node.querySelectorAll('img'), image => image.decode().catch(() => undefined)));

  const excluded = 'details, [data-png-exclude]';
  const staging = document.createElement('div');
  let capture = node;
  if (node.querySelector(excluded)) {
    // Let the cleaned report reflow before html-to-image measures it.
    capture = node.cloneNode(true) as HTMLElement;
    capture.querySelectorAll('details[data-png-expand]').forEach(details => {
      const section = document.createElement('div');
      section.className = details.className;
      details.querySelector(':scope > summary')?.remove();
      section.append(...details.childNodes);
      details.replaceWith(section);
    });
    capture.querySelectorAll(excluded).forEach(element => element.remove());
    staging.inert = true;
    Object.assign(staging.style, {
      position: 'fixed',
      top: '0',
      left: '-100000px',
      width: `${node.getBoundingClientRect().width}px`,
    });
    staging.append(capture);
    node.after(staging);
  }

  try {
    const blob = await toBlob(capture, {
      pixelRatio: 2,
      preferredFontFormat: 'woff2',
      style: { margin: '0' },
    });
    if (!blob) throw new Error('The image could not be created. Please try again.');
    return blob;
  } finally {
    staging.remove();
  }
}

export function SceneExport({ target, title, onExport }: {
  target: RefObject<HTMLElement | null>; title: string; onExport?: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [download, setDownload] = useState<string>();
  useEffect(() => () => { if (download) URL.revokeObjectURL(download); }, [download]);

  const copy = async () => {
    if (!target.current || busy) return;
    onExport?.();
    setBusy(true); setStatus('Creating PNG…'); setDownload(undefined);
    // Start the clipboard write during the click, before rendering awaits fonts
    // and portraits. This preserves user activation in browsers such as Safari.
    const png = scenePng(target.current);
    try {
      if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
        throw new Error('Clipboard image copying is unavailable in this browser.');
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
      setStatus('PNG copied! Paste it into Discord or any chat.');
    } catch {
      try {
        setDownload(URL.createObjectURL(await png));
        setStatus('Clipboard access is unavailable. Download the PNG to share it.');
      } catch {
        setStatus('Could not create the PNG. Please try again.');
      }
    } finally { setBusy(false); }
  };

  return <div className="scene-export-controls">
    <button className="subtle" onClick={() => void copy()} disabled={busy}>{busy ? 'Creating PNG…' : 'Copy scene as PNG'}</button>
    {download && <a className="button subtle" href={download} download={`${title.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 100) || 'scene'}.png`}>Download PNG</a>}
    <span role="status">{status}</span>
  </div>;
}
