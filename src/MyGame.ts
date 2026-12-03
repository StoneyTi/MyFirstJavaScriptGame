import { Game, GameFramework } from "./index.js";
import type { GameObject } from "./index.js";

const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 800;
let RectangleCount = 1;
let Points = 0;
let speedMultiplier = 1;
let SizeMultiplier = 1;

class MyGame extends Game {
    init(): void { }

    update(deltaTime: number): void {
        updateButtons();
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = "black";
        ctx.font = "24px Arial";
        ctx.fillText(`Points: ${Points}`, 20, 70);
    }

    onMouseClick(x: number, y: number): void {
        this.newRectangle();
    }

    newRectangle(): void {
        const size = 20;
        const rect = new Rectangle(
            Math.random() * (CANVAS_WIDTH - size),
            Math.random() * (CANVAS_HEIGHT - size),
            size,
            size,
            200,
            200,
            "black",
        );
        framework.addObject(rect);
        RectangleCount++;
    }
}

class Rectangle implements GameObject {
    constructor(
        public x: number,
        public y: number,
        public width: number,
        public height: number,
        public speedX: number,
        public speedY: number,
        public color: string,
    ) { }

    get drawWidth(): number { return this.width * SizeMultiplier; }
    get drawHeight(): number { return this.height * SizeMultiplier; }

    update(deltaTime: number): void {
        this.x += this.speedX * speedMultiplier * deltaTime;
        this.y += this.speedY * speedMultiplier * deltaTime;

        //Logik Links/Rechts
        if (this.x + this.drawWidth > CANVAS_WIDTH && this.speedX > 0) {
            this.x = CANVAS_WIDTH - this.drawWidth;
            this.speedX *= -1;
            Points++;
        } else if (this.x < 0 && this.speedX < 0) {
            this.x = 0;
            this.speedX *= -1;
            Points++;
        }

        //Logik Oben/Unten
        if (this.y + this.drawHeight > CANVAS_HEIGHT && this.speedY > 0) {
            this.y = CANVAS_HEIGHT - this.drawHeight;
            this.speedY *= -1;
            Points++;
        } else if (this.y < 0 && this.speedY < 0) {
            this.y = 0;
            this.speedY *= -1;
            Points++;
        }
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.drawWidth, this.drawHeight);
    }
}

let newRectangleCost = 10;
let biggerRectanglesCost = 30;
let speedUpCost = 50;
const newRectangleButton = document.getElementById("newRectangle") as HTMLButtonElement;
const biggerRectanglesButton = document.getElementById("biggerRectangles") as HTMLButtonElement;
const speedUpButton = document.getElementById("speedUp") as HTMLButtonElement;

function updateButtons(): void {
    newRectangleButton.textContent = `New Rectangle\nCost: ${newRectangleCost} Points`;
    newRectangleButton.disabled = Points < newRectangleCost;
    biggerRectanglesButton.textContent = `Bigger Rectangles\nCost: ${biggerRectanglesCost} Points`;
    biggerRectanglesButton.disabled = Points < biggerRectanglesCost;
    speedUpButton.textContent = `Speed Up\nCost: ${speedUpCost} Points`;
    speedUpButton.disabled = Points < speedUpCost;
}

newRectangleButton.addEventListener("click", () => {
    if (Points >= newRectangleCost) {
        Points -= newRectangleCost;
        newRectangleCost = Math.round(newRectangleCost * 1.5);
        game.newRectangle();
        updateButtons();
    }
});

speedUpButton.addEventListener("click", () => {
    if (Points >= speedUpCost) {
        Points -= speedUpCost;
        speedUpCost = Math.round(speedUpCost * 1.5);
        speedMultiplier *= 1.2;
        updateButtons();
    }
});

biggerRectanglesButton.addEventListener("click", () => {
    if (Points >= biggerRectanglesCost) {
        Points -= biggerRectanglesCost;
        biggerRectanglesCost = Math.round(biggerRectanglesCost * 1.5);
        SizeMultiplier *= 1.2
        updateButtons();
    }
});

const game = new MyGame();
const framework = new GameFramework(game, CANVAS_WIDTH, CANVAS_HEIGHT, "canvas");
framework.addObject(new Rectangle(100, 100, 20, 20, 200, 200, "black"));
framework.start();