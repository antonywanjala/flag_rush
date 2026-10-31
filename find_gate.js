class TimedGate {
    constructor(x, floorY, options = {}) {
        this.x = x;
        this.width = options.width || 24;
        this.height = options.height || 156;
        this.y = floorY - this.height;
        this.cycle = options.cycle || 3.5;
        this.openDuration = options.openDuration || 1;
        this.phase = options.phase || 0;
        this.clock = this.phase;
        this.isOpen = false;
        this.label = options.label || 'GATE';
    }
