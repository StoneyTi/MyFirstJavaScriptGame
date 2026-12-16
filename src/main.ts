import { Game, GameFramework } from "./index.js";
import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    GameState,
    Rectangle,
    createRandomRectangle,
} from "./gameLogic.js";

const state = new GameState();

class MyGame extends Game {
    init(): void { }

    update(deltaTime: number): void {
        updateButtons();
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = "black";
        ctx.font = "24px Arial";
        ctx.fillText(`Points: ${state.points}`, 20, 70);
    }

    onMouseClick(x: number, y: number): void {
        this.newRectangle();
    }

    newRectangle(): void {
        framework.addObject(createRandomRectangle(state));
    }
}

const newRectangleButton = document.getElementById("newRectangle") as HTMLButtonElement;
const biggerRectanglesButton = document.getElementById("biggerRectangles") as HTMLButtonElement;
const speedUpButton = document.getElementById("speedUp") as HTMLButtonElement;

function updateButtons(): void {
    newRectangleButton.textContent = `New Rectangle\nCost: ${state.newRectangleCost} Points`;
    newRectangleButton.disabled = !state.canBuyNewRectangle;
    biggerRectanglesButton.textContent = `Bigger Rectangles\nCost: ${state.biggerRectanglesCost} Points`;
    biggerRectanglesButton.disabled = !state.canBuyBiggerRectangles;
    speedUpButton.textContent = `Speed Up\nCost: ${state.speedUpCost} Points`;
    speedUpButton.disabled = !state.canBuySpeedUp;
}

newRectangleButton.addEventListener("click", () => {
    if (state.buyNewRectangle()) {
        game.newRectangle();
        updateButtons();
    }
});

speedUpButton.addEventListener("click", () => {
    if (state.buySpeedUp()) {
        updateButtons();
    }
});

biggerRectanglesButton.addEventListener("click", () => {
    if (state.buyBiggerRectangles()) {
        updateButtons();
    }
});

const game = new MyGame();
const framework = new GameFramework(game, CANVAS_WIDTH, CANVAS_HEIGHT, "canvas");
framework.addObject(new Rectangle(100, 100, 20, 20, 200, 200, "black", state));
framework.start();
