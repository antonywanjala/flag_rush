class WindCurrent {
    constructor(x, floorY, options = {}) {
        this.x = x + 8;
        this.width = Math.max(76, (options.endTile - options.startTile) * TILE_SIZE - 16);
        this.height = options.height || 230;
        this.y = floorY - this.height - 12;
        this.bottom = floorY - 12;
        this.direction = options.direction < 0 ? -1 : 1;
        this.force = Math.max(0, Number(options.force) || 0);
        this.label = options.label || 'WIND CURRENT';
        this.color = options.color || '#7cffeb';
        this.phase = options.phase || 0;
        this.windIndex = Number.isFinite(options.windIndex) ? options.windIndex : 0;
        this.speedThreshold = Math.max(9, Number(options.precisionSpeed) || 12);
        this.precisionLines = {
            speed: {
                label: 'VELOCITY ENTRY',
                name: `${this.label} // VELOCITY`,
                reward: 300,
                color: '#fff4b0'
            },
            counter: {
                label: 'COUNTER VECTOR',
                name: `${this.label} // VECTOR`,
                reward: 450,
                color: '#7cffeb'
            },
            dash: {
                label: 'CLEAN THREAD',
                name: `${this.label} // THREAD`,
                reward: 600,
                color: '#ff7bd5'
            }
        };
        this.precisionClaimed = null;
        this.precisionAttempt = this.createPrecisionAttempt();
    }

    createPrecisionAttempt() {
        return {
            entered: false,
            entrySpeed: 0,
            counterTime: 0,
            dashTouched: false,
            dashAtExit: false
        };
    }

    resetPrecisionAttempt() {
        this.precisionAttempt = this.createPrecisionAttempt();
    }

    contains(entity) {
        const centerX = entity.x + entity.width / 2;
        const centerY = entity.y + entity.height / 2;
        return centerX > this.x && centerX < this.x + this.width &&
            centerY > this.y && centerY < this.bottom;
    }

    draw(ctx, camera, time = 0, isActive = false) {
        const screenX = this.x - camera.x;
        const screenY = this.y - camera.y;
        if (screenX + this.width < -100 || screenX > window.innerWidth + 100) return;

        const pulse = (Math.sin(time * 7 + this.phase) + 1) * 0.5;
        const directionLabel = this.direction > 0 ? 'PUSH RIGHT' : 'PUSH LEFT';
        const streamColor = isActive ? '#ffffff' : this.color;
        const edgeAlpha = isActive ? 0.92 : 0.58;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        const currentGradient = ctx.createLinearGradient(screenX, 0, screenX + this.width, 0);
        currentGradient.addColorStop(0, `${this.color}08`);
        currentGradient.addColorStop(0.5, `${this.color}${isActive ? '28' : '16'}`);
        currentGradient.addColorStop(1, `${this.color}08`);
        ctx.fillStyle = currentGradient;
        ctx.fillRect(screenX, screenY, this.width, this.height);

        ctx.strokeStyle = `${this.color}${isActive ? 'b8' : '68'}`;
        ctx.shadowBlur = isActive ? 24 : 14;
        ctx.shadowColor = this.color;
        ctx.lineWidth = isActive ? 3 : 2;
        ctx.setLineDash([8, 10]);
        ctx.strokeRect(screenX, screenY, this.width, this.height);
        ctx.setLineDash([]);

        // Repeating stream ribbons make both the direction and the usable gap readable.
        const arrowTravel = this.width + 72;
        for (let row = 0; row < 5; row++) {
            const rowY = screenY + 26 + row * Math.max(34, (this.height - 50) / 4);
            const progress = ((time * 92 + this.phase * 34 + row * 42) % arrowTravel) - 36;
            const startX = this.direction > 0
                ? screenX + progress
                : screenX + this.width - progress;
            const length = Math.min(48, Math.max(28, this.width * 0.42));
            const endX = startX + this.direction * length;
            const controlX = (startX + endX) * 0.5;

            ctx.globalAlpha = (0.28 + pulse * 0.16) * edgeAlpha;
            ctx.strokeStyle = streamColor;
            ctx.lineWidth = isActive ? 3 : 2;
            ctx.beginPath();
            ctx.moveTo(startX, rowY);
            ctx.quadraticCurveTo(controlX, rowY - 5 + pulse * 8, endX, rowY);
            ctx.stroke();

            ctx.fillStyle = streamColor;
            ctx.beginPath();
            ctx.moveTo(endX, rowY);
            ctx.lineTo(endX - this.direction * 10, rowY - 6);
            ctx.lineTo(endX - this.direction * 10, rowY + 6);
            ctx.closePath();
            ctx.fill();
        }

        // Small entry markers preview the push before Dash crosses the gap.
        ctx.globalAlpha = 0.64 + pulse * 0.2;
        ctx.fillStyle = streamColor;
        for (let i = 0; i < 3; i++) {
            const markerY = screenY + 36 + i * 22;
            const markerX = this.direction > 0 ? screenX - 10 : screenX + this.width + 10;
            ctx.beginPath();
            if (this.direction > 0) {
                ctx.moveTo(markerX - 7, markerY - 6);
                ctx.lineTo(markerX + 5, markerY);
                ctx.lineTo(markerX - 7, markerY + 6);
            } else {
                ctx.moveTo(markerX + 7, markerY - 6);
                ctx.lineTo(markerX - 5, markerY);
                ctx.lineTo(markerX + 7, markerY + 6);
            }
            ctx.closePath();
            ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = 'rgba(5, 12, 27, 0.88)';
        ctx.fillRect(screenX + this.width / 2 - 73, screenY - 31, 146, 22);
        ctx.strokeStyle = `${streamColor}bb`;
        ctx.lineWidth = 1;
        ctx.strokeRect(screenX + this.width / 2 - 73, screenY - 31, 146, 22);
        ctx.fillStyle = streamColor;
        ctx.font = '700 8px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${this.label} · ${directionLabel}`, screenX + this.width / 2, screenY - 17);

        // Optional precision routes are marked directly on the stream so players can
        // choose a replay line without needing a separate tutorial overlay.
        const claimedLine = this.precisionClaimed ? this.precisionLines[this.precisionClaimed] : null;
        const guideAlpha = isActive ? 0.9 : 0.5;
        const guideLeft = screenX + 15;
        const guideRight = screenX + this.width - 15;
        const guideTop = screenY + 23;
        const guideBottom = screenY + this.height - 24;
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = guideAlpha;
        ctx.lineWidth = isActive ? 3 : 2;
        ctx.shadowBlur = isActive ? 14 : 7;

        // SPEED: a bright entry gate at the upwind edge.
        ctx.strokeStyle = this.precisionLines.speed.color;
        ctx.shadowColor = this.precisionLines.speed.color;
        ctx.beginPath();
        ctx.moveTo(guideLeft, guideTop);
        ctx.lineTo(guideLeft, guideBottom);
        ctx.stroke();
        ctx.fillStyle = this.precisionLines.speed.color;
        ctx.beginPath();
        ctx.moveTo(guideLeft, guideTop - 4);
        ctx.lineTo(guideLeft + 8, guideTop + 5);
        ctx.lineTo(guideLeft, guideTop + 14);
        ctx.closePath();
        ctx.fill();

        // VECTOR: the intended landing lane is a diagonal, counter-steered line.
        ctx.strokeStyle = this.precisionLines.counter.color;
        ctx.shadowColor = this.precisionLines.counter.color;
        ctx.setLineDash([7, 6]);
        ctx.beginPath();
        ctx.moveTo(guideLeft + 12, guideBottom - 18);
        ctx.lineTo(guideRight - 12, guideTop + 24);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = this.precisionLines.counter.color;
        ctx.beginPath();
        ctx.moveTo(guideRight - 12, guideTop + 24);
        ctx.lineTo(guideRight - 25, guideTop + 24);
        ctx.lineTo(guideRight - 17, guideTop + 34);
        ctx.closePath();
        ctx.fill();

        // THREAD: a narrow center rail for a dash that crosses the whole stream.
        const threadY = screenY + this.height * 0.52;
        ctx.strokeStyle = this.precisionLines.dash.color;
        ctx.shadowColor = this.precisionLines.dash.color;
        ctx.setLineDash([4, 7]);
        ctx.beginPath();
        ctx.moveTo(guideLeft + 8, threadY - 7);
        ctx.lineTo(guideRight - 8, threadY - 7);
        ctx.moveTo(guideLeft + 8, threadY + 7);
        ctx.lineTo(guideRight - 8, threadY + 7);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = claimedLine ? claimedLine.color : 'rgba(255, 255, 255, 0.74)';
        ctx.font = '700 6px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        const guideLabel = claimedLine
            ? `✓ ${claimedLine.label}`
            : `SPD ${this.speedThreshold}+  ·  VECTOR  ·  DASH`;
        ctx.fillText(guideLabel, screenX + this.width / 2, screenY + this.height - 8);
        ctx.restore();
    }
}
