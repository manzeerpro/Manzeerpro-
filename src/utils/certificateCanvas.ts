export interface CertificateExportData {
  studentName: string;
  completionDate: string;
  certificateId: string;
  filename: string;
}

const WIDTH = 1980;
const HEIGHT = 1400;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(' ');
  let line = '';
  let y = startY;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, cx, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, cx, y);
  }
  return y;
}

export async function renderCertificateCanvas(
  data: Omit<CertificateExportData, 'filename'>,
): Promise<HTMLCanvasElement> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    } catch {
      // Proceed with available system fonts
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  // 1. Cream archival paper base
  ctx.fillStyle = '#fcfaf4';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle radial gold glow in center
  const radial = ctx.createRadialGradient(
    WIDTH / 2,
    HEIGHT / 2,
    60,
    WIDTH / 2,
    HEIGHT / 2,
    WIDTH * 0.45,
  );
  radial.addColorStop(0, 'rgba(201, 162, 39, 0.08)');
  radial.addColorStop(1, 'rgba(201, 162, 39, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Subtle diagonal guilloche lines
  ctx.save();
  ctx.strokeStyle = 'rgba(11, 25, 44, 0.022)';
  ctx.lineWidth = 2;
  for (let d = -HEIGHT; d < WIDTH + HEIGHT; d += 32) {
    ctx.beginPath();
    ctx.moveTo(d, 0);
    ctx.lineTo(d + HEIGHT, HEIGHT);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Outer subtle gold edge + double navy/gold frame
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, WIDTH - 4, HEIGHT - 4);

  ctx.strokeStyle = '#0b192c';
  ctx.lineWidth = 8;
  ctx.strokeRect(32, 32, WIDTH - 64, HEIGHT - 64);

  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3.5;
  ctx.strokeRect(48, 48, WIDTH - 96, HEIGHT - 96);

  // Decorative corner accents
  const corners = [
    [66, 66, 1, 1],
    [WIDTH - 66, 66, -1, 1],
    [66, HEIGHT - 66, 1, -1],
    [WIDTH - 66, HEIGHT - 66, -1, -1],
  ];
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 38);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 38, cy);
    ctx.stroke();
  }

  const contentLeft = 112;
  const contentRight = WIDTH - 112;
  const centerX = WIDTH / 2;

  // 3. Header: Logo + Brand + Certificate ID
  const logoX = contentLeft;
  const logoY = 104;
  const logoSize = 116;

  const logoGrad = ctx.createLinearGradient(
    logoX,
    logoY,
    logoX + logoSize,
    logoY + logoSize,
  );
  logoGrad.addColorStop(0, '#06b6d4');
  logoGrad.addColorStop(0.38, '#3b82f6');
  logoGrad.addColorStop(0.72, '#a855f7');
  logoGrad.addColorStop(1, '#ec4899');
  ctx.fillStyle = logoGrad;
  drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 28);
  ctx.fill();

  ctx.fillStyle = '#080c14';
  drawRoundedRect(ctx, logoX + 5.5, logoY + 5.5, logoSize - 11, logoSize - 11, 23);
  ctx.fill();

  // Logo "A" and upward-right arrow
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 66px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('A', logoX + 20, logoY + 82);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(logoX + 70, logoY + 62);
  ctx.lineTo(logoX + 94, logoY + 38);
  ctx.moveTo(logoX + 77, logoY + 38);
  ctx.lineTo(logoX + 94, logoY + 38);
  ctx.lineTo(logoX + 94, logoY + 55);
  ctx.stroke();

  // Header brand text
  const brandX = logoX + logoSize + 30;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#a68216';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('PRESENTED BY TUTOR_MANZEERPRO AGENCY', brandX, 136);

  ctx.fillStyle = '#0b192c';
  ctx.font = '800 44px "Cinzel", Georgia, serif';
  ctx.fillText('AI 2K27: LEARN AI', brandX, 184);

  ctx.fillStyle = '#475569';
  ctx.font = '500 23px "Noto Sans Tamil", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ஆழமான தமிழ் விளக்கங்களுடன் · 4 Modules · 14 Lessons', brandX, 218);

  // Header right: Certificate ID
  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748b';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CERTIFICATE ID', contentRight, 148);

  ctx.fillStyle = '#0b192c';
  ctx.font = '700 30px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(data.certificateId, contentRight, 190);

  // Header divider
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(contentLeft, 260);
  ctx.lineTo(contentRight, 260);
  ctx.stroke();

  // 4. Center Title & Student Name
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a68216';
  ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('OFFICIAL RECOGNITION OF EXCELLENCE', centerX, 372);

  ctx.fillStyle = '#0b192c';
  ctx.font = '800 84px "Cinzel", Georgia, serif';
  ctx.fillText('CERTIFICATE OF COMPLETION', centerX, 466);

  // Gold accent flourish under heading
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(centerX - 180, 498);
  ctx.lineTo(centerX + 180, 498);
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = 'italic 400 32px "Playfair Display", Georgia, serif';
  ctx.fillText('This certificate is proudly presented to', centerX, 576);

  // Student Name with dynamic scaling so very long names fit neatly
  const cleanName = data.studentName.trim() || 'Student Name';
  let nameSize = 96;
  ctx.font = `700 ${nameSize}px "Playfair Display", Georgia, serif`;
  const maxNameWidth = WIDTH - 320;
  while (ctx.measureText(cleanName).width > maxNameWidth && nameSize > 48) {
    nameSize -= 4;
    ctx.font = `700 ${nameSize}px "Playfair Display", Georgia, serif`;
  }
  ctx.fillStyle = '#0b192c';
  ctx.fillText(cleanName, centerX, 706);

  const lineHalfW = Math.max(380, Math.min(maxNameWidth / 2 + 40, ctx.measureText(cleanName).width / 2 + 90));
  ctx.strokeStyle = 'rgba(11, 25, 44, 0.85)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX - lineHalfW, 738);
  ctx.lineTo(centerX + lineHalfW, 738);
  ctx.stroke();

  // Body description
  ctx.fillStyle = '#334155';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  const desc =
    'for successfully completing all 14 lessons and passing the Final Certification Exam of “AI 2K27: Learn AI” provided by tutor_manzeerpro, demonstrating proficiency in AI Tools, 4-Part Prompting, Daily AI Workflows, and Future-Proof AI Skills.';
  drawWrappedText(ctx, desc, centerX, 826, 1380, 44);

  // 5. Footer divider
  ctx.strokeStyle = 'rgba(201, 162, 39, 0.4)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(contentLeft, 996);
  ctx.lineTo(contentRight, 996);
  ctx.stroke();

  // Left: Date of Completion
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0b192c';
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.completionDate, contentLeft, 1184);

  ctx.strokeStyle = 'rgba(11, 25, 44, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(contentLeft, 1202);
  ctx.lineTo(contentLeft + 460, 1202);
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('DATE OF COMPLETION', contentLeft, 1238);

  // Center: Verified Seal
  const sealX = centerX;
  const sealY = 1152;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 108, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a227';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 97, 0, Math.PI * 2);
  ctx.fillStyle = '#0b192c';
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(sealX, sealY, 86, 0, Math.PI * 2);
  ctx.strokeStyle = '#f3df8a';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 5]);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 26px "Cinzel", Georgia, serif';
  ctx.fillText('2K27', sealX, sealY - 12);

  ctx.fillStyle = '#f3df8a';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TUTOR_MANZEERPRO', sealX, sealY + 14);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VERIFIED SEAL', sealX, sealY + 36);

  // Right: Founder Signature & Label
  ctx.save();
  ctx.translate(contentRight - 390, 1032);
  ctx.scale(1.52, 1.52);
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const p1 = new Path2D(
    'M 88 73 C 70 84, 34 79, 26 57 C 19 37, 36 16, 62 18 C 85 20, 99 36, 95 57 C 92 71, 74 79, 59 73',
  );
  ctx.lineWidth = 2.6;
  ctx.stroke(p1);

  const p2 = new Path2D(
    'M 43 66 L 46 31 C 46 28, 49 28, 51 32 L 60 55 L 70 30 C 72 27, 75 28, 76 32 L 77 65',
  );
  ctx.lineWidth = 2.8;
  ctx.stroke(p2);

  const p3 = new Path2D(
    'M 77 65 C 83 68, 89 63, 93 57 C 96 52, 99 59, 98 63 C 97 67, 102 68, 107 61 C 110 56, 113 64, 113 66 C 116 68, 121 63, 125 56 C 127 51, 130 61, 131 65 C 135 67, 142 61, 145 52 C 149 38, 149 16, 149 11 C 149 8, 150 26, 150 48 C 150 67, 148 87, 143 96 C 138 104, 128 102, 126 93 C 124 83, 135 72, 155 64 C 169 58, 181 55, 189 54',
  );
  ctx.lineWidth = 2.6;
  ctx.stroke(p3);

  for (const [dotX, dotY] of [
    [199, 54],
    [211, 51],
    [223, 48],
  ]) {
    ctx.beginPath();
    ctx.arc(dotX, dotY, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(11, 25, 44, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(contentRight - 460, 1192);
  ctx.lineTo(contentRight, 1192);
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#0b192c';
  ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MHD_MANZEER', contentRight, 1234);

  ctx.fillStyle = '#475569';
  ctx.font = 'italic 500 20px "Playfair Display", Georgia, serif';
  ctx.fillText('Founder & Lead Instructor, tutor_manzeerpro', contentRight, 1266);

  return canvas;
}

export async function downloadCertificatePng(data: CertificateExportData): Promise<string> {
  const canvas = await renderCertificateCanvas(data);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png'),
  );

  const link = document.createElement('a');
  link.download = data.filename;
  link.style.display = 'none';

  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    link.href = objectUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 10000);
    return objectUrl;
  }

  const dataUrl = canvas.toDataURL('image/png');
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return dataUrl;
}
