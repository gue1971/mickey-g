import type { LayoutData } from '../types/layout';
import { mmToM } from '../types/layout';

export class Minimap {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private layout: LayoutData;
  private scale: number;
  private padX = 10;
  private padY = 8;

  constructor(
    canvas: HTMLCanvasElement,
    layout: LayoutData,
    onSelectWorldPos: (x: number, z: number) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.layout = layout;

    const maxW = 18.5;
    const maxH = 5.2;
    this.scale = Math.min(
      (canvas.width - this.padX * 2) / maxW,
      (canvas.height - this.padY * 2) / maxH
    );

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
      const wx = (px - this.padX) / this.scale;
      const wz = (py - this.padY) / this.scale;
      if (wx >= 0 && wx <= 18.5 && wz >= 0 && wz <= 5.2) {
        onSelectWorldPos(wx, wz);
      }
    });
  }

  private toPx(xM: number, zM: number): [number, number] {
    return [this.padX + xM * this.scale, this.padY + zM * this.scale];
  }

  public render(playerX: number, playerZ: number, yawRad: number, selectedUnitId: string | null) {
    const { ctx, canvas, layout, scale } = this;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Room L-shape polygon
    ctx.beginPath();
    layout.room_polygon_mm.forEach(([xm, ym], i) => {
      const [px, py] = this.toPx(mmToM(xm), mmToM(ym));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = '#242930';
    ctx.fill();
    ctx.strokeStyle = '#9aa8b5';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Booth
    const booth = layout.architecture_mm.booth;
    const [bx, by] = this.toPx(mmToM(booth.x), mmToM(booth.y));
    ctx.fillStyle = '#47433c';
    ctx.fillRect(bx, by, mmToM(booth.w) * scale, mmToM(booth.d) * scale);

    // Pillar
    const pillar = layout.architecture_mm.pillar;
    const [plx, ply] = this.toPx(mmToM(pillar.x), mmToM(pillar.y));
    ctx.fillStyle = '#6e7680';
    ctx.fillRect(plx, ply, mmToM(pillar.w) * scale, mmToM(pillar.d) * scale);

    // Landing & stairs
    const landing = layout.architecture_mm.landing;
    const [lx, ly] = this.toPx(mmToM(landing.x), mmToM(landing.y));
    ctx.fillStyle = '#363b42';
    ctx.fillRect(lx, ly, mmToM(landing.w) * scale, mmToM(landing.d) * scale);

    const stairs = layout.architecture_mm.stairs;
    const [sx, sy] = this.toPx(mmToM(stairs.x), mmToM(stairs.y));
    ctx.fillStyle = '#2d3138';
    ctx.fillRect(sx, sy, mmToM(stairs.w) * scale, mmToM(stairs.d) * scale);
    ctx.strokeStyle = '#5a636e';
    ctx.lineWidth = 0.8;
    for (let i = 1; i < 10; i++) {
      const tx = sx + (mmToM(stairs.w) * scale * i) / 10;
      ctx.beginPath();
      ctx.moveTo(tx, sy);
      ctx.lineTo(tx, sy + mmToM(stairs.d) * scale);
      ctx.stroke();
    }

    // All units
    for (const u of layout.units) {
      const isRot90 = Math.abs(u.angle_deg % 180) === 90;
      const w = mmToM(isRot90 ? u.d_mm : u.w_mm) * scale;
      const d = mmToM(isRot90 ? u.w_mm : u.d_mm) * scale;
      const [ux, uy] = this.toPx(mmToM(u.x_mm), mmToM(u.y_mm));

      if (u.id === selectedUnitId) {
        ctx.fillStyle = '#ffd166';
      } else if (u.num === 'UC') {
        ctx.fillStyle = '#d94b38';
      } else if (u.num === 'EX' || u.num === 'TR') {
        ctx.fillStyle = '#4ea8de';
      } else if (u.cp === 'VS_REDTENT_DUAL') {
        ctx.fillStyle = '#e05a47';
      } else if (u.cp === 'UPRIGHT_WHEEL' || u.cp === 'COCKPIT_WHEEL') {
        ctx.fillStyle = '#38a89d';
      } else {
        ctx.fillStyle = '#89a0ad';
      }
      ctx.fillRect(ux - w / 2, uy - d / 2, w, d);
    }

    // Player FOV cone & dot
    // Three.js camera looks along (-sin(yaw), 0, -cos(yaw))
    const [px, py] = this.toPx(playerX, playerZ);
    const dirX = -Math.sin(yawRad);
    const dirZ = -Math.cos(yawRad);
    const angle = Math.atan2(dirZ, dirX);

    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, 16, angle - 0.45, angle + 0.45);
    ctx.closePath();
    ctx.fillStyle = 'rgba(217, 75, 56, 0.35)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(px, py, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ff6b57';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
}
