// MyGame - Example implementation of Game interface

import { Game, GameFramework } from "./index.js";
import type { GameObject } from "./index.js";

const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 800;
let RectangleCount = 1;
let Points = 0;

class MyGame extends Game {
    init(): void { }

    update(deltaTime: number): void { }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = "black";
        ctx.font = "24px Arial";
        ctx.fillText(`Rechtecke: ${RectangleCount}`, 20, 40);
        ctx.fillText(`Punkte: ${Points}`, 20, 70);
    }

    onMouseClick(x: number, y: number): void {
        this.newRectangle();
    }

    newRectangle(): void {
        const size = 20;
        framework.addObject(
            new Rectangle(
                Math.random() * (CANVAS_WIDTH - size),
                Math.random() * (CANVAS_HEIGHT - size),
                size,
                size,
                200,
                200,
                `hsl(${Math.random() * 360}, 80%, 50%)`,
            ),
        );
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

    update(deltaTime: number): void {
        this.x += this.speedX * deltaTime;
        this.y += this.speedY * deltaTime;

        //Logik Links/Rechts
        if (this.x + this.width > CANVAS_WIDTH) {
            this.x = CANVAS_WIDTH - this.width;
            this.speedX *= -1;
            Points++;
        } else if (this.x < 0) {
            this.x = 0;
            this.speedX *= -1;
            Points++;
        }

        //Logik Oben/Unten
        if (this.y + this.height > CANVAS_HEIGHT) {
            this.y = CANVAS_HEIGHT - this.height;
            this.speedY *= -1;
            Points++;
        } else if (this.y < 0) {
            this.y = 0;
            this.speedY *= -1;
            Points++;
        }
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

const game = new MyGame();
const framework = new GameFramework(game, CANVAS_WIDTH, CANVAS_HEIGHT, "canvas");
framework.addObject(new Rectangle(100, 100, 20, 20, 200, 200, `hsl(${Math.random() * 360}, 80%, 50%)`));
framework.start();