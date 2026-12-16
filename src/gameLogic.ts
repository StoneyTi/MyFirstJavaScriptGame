import type { GameObject } from "./index.js";

export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 800;

export class GameState {
    points = 0;
    speedMultiplier = 1;
    sizeMultiplier = 1;
    newRectangleCost = 10;
    biggerRectanglesCost = 30;
    speedUpCost = 50;

    get canBuyNewRectangle(): boolean {
        return this.points >= this.newRectangleCost;
    }

    get canBuyBiggerRectangles(): boolean {
        return this.points >= this.biggerRectanglesCost;
    }

    get canBuySpeedUp(): boolean {
        return this.points >= this.speedUpCost;
    }

    buyNewRectangle(): boolean {
        if (!this.canBuyNewRectangle) return false;
        this.points -= this.newRectangleCost;
        this.newRectangleCost = Math.round(this.newRectangleCost * 1.5);
        return true;
    }

    buyBiggerRectangles(): boolean {
        if (!this.canBuyBiggerRectangles) return false;
        this.points -= this.biggerRectanglesCost;
        this.biggerRectanglesCost = Math.round(this.biggerRectanglesCost * 1.5);
        this.sizeMultiplier *= 1.2;
        return true;
    }

    buySpeedUp(): boolean {
        if (!this.canBuySpeedUp) return false;
        this.points -= this.speedUpCost;
        this.speedUpCost = Math.round(this.speedUpCost * 1.5);
        this.speedMultiplier *= 1.2;
        return true;
    }
}

export class Rectangle implements GameObject {
    constructor(
        public x: number,
        public y: number,
        public width: number,
        public height: number,
        public speedX: number,
        public speedY: number,
        public color: string,
        private state: GameState,
        private canvasWidth: number = CANVAS_WIDTH,
        private canvasHeight: number = CANVAS_HEIGHT,
    ) { }

    get drawWidth(): number { return this.width * this.state.sizeMultiplier; }
    get drawHeight(): number { return this.height * this.state.sizeMultiplier; }

    update(deltaTime: number): void {
        this.x += this.speedX * this.state.speedMultiplier * deltaTime;
        this.y += this.speedY * this.state.speedMultiplier * deltaTime;

        if (this.x + this.drawWidth > this.canvasWidth && this.speedX > 0) {
            this.x = this.canvasWidth - this.drawWidth;
            this.speedX *= -1;
            this.state.points++;
        } else if (this.x < 0 && this.speedX < 0) {
            this.x = 0;
            this.speedX *= -1;
            this.state.points++;
        }

        if (this.y + this.drawHeight > this.canvasHeight && this.speedY > 0) {
            this.y = this.canvasHeight - this.drawHeight;
            this.speedY *= -1;
            this.state.points++;
        } else if (this.y < 0 && this.speedY < 0) {
            this.y = 0;
            this.speedY *= -1;
            this.state.points++;
        }
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.drawWidth, this.drawHeight);
    }
}

export function createRandomRectangle(
    state: GameState,
    random: () => number = Math.random,
): Rectangle {
    const size = 20;
    return new Rectangle(
        random() * (CANVAS_WIDTH - size),
        random() * (CANVAS_HEIGHT - size),
        size,
        size,
        200,
        200,
        "black",
        state,
    );
}
