class PaceSign {
    constructor(x, floorY, options = {}) {
        this.x = x;
        this.floorY = floorY;
        this.kind = options.kind || 'gap';
        this.tag = options.tag || 'PACE TARGET';
        this.title = options.title || 'COMMIT';
        this.detail = options.detail || 'HOLD SPEED // READ AHEAD';
        this.secondaryTag = options.secondaryTag || '';
        this.theme = options.theme || {};
        this.index = options.index || 0;
    }

    drawPanel(ctx, left, top, width, height) {
        const themeId = this.theme.id || 'sun';
        ctx.beginPath();
        if (themeId === 'neon') {
            ctx.moveTo(left + 9, top);
            ctx.lineTo(left + width - 7, top);
            ctx.lineTo(left + width, top + 8);
            ctx.lineTo(left + width - 9, top + height);
            ctx.lineTo(left + 7, top + height);
            ctx.lineTo(left, top + height - 8);
        } else if (themeId === 'blood') {
            ctx.moveTo(left + 5, top);
            ctx.lineTo(left + width - 5, top);
            ctx.lineTo(left + width, top + 6);
            ctx.lineTo(left + width - 5, top + height);
            ctx.lineTo(left + 6, top + height);
            ctx.lineTo(left, top + height - 7);
        } else {
            ctx.moveTo(left + 6, top);
            ctx.lineTo(left + width - 6, top);
            ctx.lineTo(left + width, top + 6);
            ctx.lineTo(left + width - 6, top + height);
            ctx.lineTo(left + 6, top + height);
            ctx.lineTo(left, top + height - 6);
        }
        ctx.closePath();
    }

    fitText(ctx, text, maxWidth, font) {
        ctx.font = font;
        if (ctx.measureText(text).width <= maxWidth) return text;
        let fitted = text;
        while (fitted.length > 4 && ctx.measureText(`${fitted}…`).width > maxWidth) {
            fitted = fitted.slice(0, -1);
        }
        return `${fitted}…`;
    }

    draw(ctx, camera, time = 0) {
        const screenX = this.x - camera.x;
        const baseY = this.floorY - camera.y;
        if (screenX < -190 || screenX > window.innerWidth + 190) return;

        const accent = this.theme.accent || '#ffd166';
        const secondary = this.theme.secondary || '#7cffeb';
        const dark = this.theme.dark || 'rgba(5, 12, 27, 0.92)';
        const boardWidth = 148;
        const boardHeight = 48;
        const boardLeft = screenX - boardWidth / 2;
        const boardTop = baseY - 148;
        const pulse = (Math.sin(time * 6 + this.index * 0.8) + 1) * 0.5;
        const textWidth = boardWidth - 34;

        ctx.save();
        ctx.lineJoin = 'round';

        // Pole and ground shoe make the board feel embedded in the route, not HUD-like.
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(7, 10, 24, 0.92)';
        ctx.fillRect(screenX - 3, boardTop + boardHeight - 1, 6, baseY - boardTop - boardHeight + 2);
        ctx.fillStyle = secondary;
        ctx.fillRect(screenX - 1, boardTop + boardHeight, 2, baseY - boardTop - boardHeight);
        ctx.fillStyle = dark;
        ctx.fillRect(screenX - 18, baseY - 5, 36, 5);

        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowBlur = 14 + pulse * 8;
        ctx.shadowColor = accent;
        ctx.fillStyle = dark;
        this.drawPanel(ctx, boardLeft, boardTop, boardWidth, boardHeight);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        this.drawPanel(ctx, boardLeft, boardTop, boardWidth, boardHeight);
        ctx.stroke();

        if (this.theme.id === 'neon') {
            ctx.globalAlpha = 0.72;
            ctx.strokeStyle = secondary;
            ctx.lineWidth = 1;
            this.drawPanel(ctx, boardLeft + 4, boardTop + 4, boardWidth - 8, boardHeight - 8);
            ctx.stroke();
        } else if (this.theme.id === 'blood') {
            ctx.globalAlpha = 0.65;
            ctx.strokeStyle = secondary;
            ctx.lineWidth = 3;
            for (let i = -1; i < 5; i++) {
                ctx.beginPath();
                ctx.moveTo(boardLeft + i * 34, boardTop + boardHeight);
                ctx.lineTo(boardLeft + i * 34 + 18, boardTop);
                ctx.stroke();
            }
        } else {
            ctx.globalAlpha = 0.72;
            ctx.strokeStyle = secondary;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(boardLeft + 15, boardTop + 23, 7 + pulse * 2, 0, Math.PI * 2);
            ctx.stroke();
            for (let i = 0; i < 4; i++) {
                const angle = i * Math.PI / 2;
                ctx.beginPath();
                ctx.moveTo(boardLeft + 15 + Math.cos(angle) * 11, boardTop + 23 + Math.sin(angle) * 11);
                ctx.lineTo(boardLeft + 15 + Math.cos(angle) * 15, boardTop + 23 + Math.sin(angle) * 15);
                ctx.stroke();
            }
        }

        // A compact icon names the commitment even when the player only catches the sign in peripheral vision.
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = accent;
        ctx.fillStyle = accent;
        ctx.lineWidth = 2;
        const iconX = boardLeft + boardWidth - 15;
        const iconY = boardTop + 24;
        if (this.kind === 'wind') {
            for (let i = -1; i <= 1; i++) {
                ctx.beginPath();
                ctx.moveTo(iconX - 9, iconY + i * 7);
                ctx.lineTo(iconX + 7, iconY + i * 7);
                ctx.stroke();
            }
        } else if (this.kind === 'momentum') {
            ctx.beginPath();
            ctx.moveTo(iconX - 9, iconY);
            ctx.lineTo(iconX + 5, iconY);
            ctx.lineTo(iconX, iconY - 6);
            ctx.moveTo(iconX + 5, iconY);
            ctx.lineTo(iconX, iconY + 6);
            ctx.stroke();
        } else if (this.kind === 'recovery') {
            ctx.strokeRect(iconX - 7, iconY - 7, 14, 14);
            ctx.beginPath();
            ctx.moveTo(iconX - 4, iconY);
            ctx.lineTo(iconX + 4, iconY);
            ctx.moveTo(iconX, iconY - 4);
            ctx.lineTo(iconX, iconY + 4);
            ctx.stroke();
        } else if (this.kind === 'challenge') {
            ctx.beginPath();
            ctx.moveTo(iconX, iconY - 8);
            ctx.lineTo(iconX + 8, iconY);
            ctx.lineTo(iconX, iconY + 8);
            ctx.lineTo(iconX - 8, iconY);
            ctx.closePath();
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.moveTo(iconX - 8, iconY - 6);
            ctx.lineTo(iconX, iconY + 5);
            ctx.lineTo(iconX + 8, iconY - 6);
            ctx.stroke();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.fillStyle = accent;
        ctx.font = '700 7px Orbitron, sans-serif';
        ctx.fillText(this.fitText(ctx, this.tag, textWidth, '700 7px Orbitron, sans-serif'), screenX - 4, boardTop + 12);
        ctx.fillStyle = '#fff4b0';
        ctx.font = '700 8px Orbitron, sans-serif';
        ctx.fillText(this.fitText(ctx, this.title, textWidth, '700 8px Orbitron, sans-serif'), screenX - 4, boardTop + 25);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.font = '600 6px Inter, sans-serif';
        ctx.fillText(this.fitText(ctx, this.detail, textWidth + 7, '600 6px Inter, sans-serif'), screenX - 4, boardTop + 38);
        if (this.secondaryTag) {
            ctx.fillStyle = secondary;
            ctx.font = '700 5px Orbitron, sans-serif';
            ctx.fillText(this.fitText(ctx, `+ ${this.secondaryTag}`, textWidth + 7, '700 5px Orbitron, sans-serif'), screenX - 4, boardTop + 45);
        }

        // Directional chevron points into the upcoming section.
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(boardLeft + 7, boardTop + boardHeight + 9);
        ctx.lineTo(boardLeft + 17, boardTop + boardHeight + 9);
        ctx.lineTo(boardLeft + 13, boardTop + boardHeight + 5);
        ctx.moveTo(boardLeft + 17, boardTop + boardHeight + 9);
        ctx.lineTo(boardLeft + 13, boardTop + boardHeight + 13);
        ctx.stroke();
        ctx.restore();
    }
}
