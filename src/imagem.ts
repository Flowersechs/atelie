/** Transforma o retrato em PNG e entrega: compartilhar no iPhone, baixar no navegador. */
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { retrato, Visual } from './personagem';

async function png(v: Visual): Promise<Blob> {
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(retrato(v, 'width="1200" height="1600"'));
  const img = new Image();
  await new Promise((ok, erro) => { img.onload = ok; img.onerror = erro; img.src = url; });
  const c = document.createElement('canvas');
  c.width = 1200; c.height = 1600;
  c.getContext('2d')!.drawImage(img, 0, 0, 1200, 1600);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error('sem imagem'))), 'image/png'));
}

/** Resolve true quando a imagem foi entregue e false quando a pessoa desistiu. */
export async function exportar(v: Visual, nome: string): Promise<boolean> {
  const b = await png(v), arquivo = (nome.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'personagem') + '.png';
  const desistiu = (e: any) => /abort|cancel|declin|denied/i.test(String(e?.name) + String(e?.code) + String(e?.message));
  try {
    if (Capacitor.isNativePlatform()) {
      const data = await new Promise<string>((ok) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.readAsDataURL(b); });
      const { uri } = await Filesystem.writeFile({ path: arquivo, data, directory: Directory.Cache });
      await Share.share({ title: nome, files: [uri] });
      return true;
    }
    const c = (window as any).claude;
    if (c?.use) {
      const d = await c.use('downloads');
      if (!d) throw new Error('indisponível');
      await d.save({ filename: arquivo, data: b });
      return true;
    }
    const f = new File([b], arquivo, { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], title: nome }); return true; }
  } catch (e) { if (desistiu(e)) return false; throw e; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(b); a.download = arquivo; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  return true;
}
