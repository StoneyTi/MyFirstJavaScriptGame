import { describe, it, expect, vi } from "vitest";
import {
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    GameState,
    Rectangle,
    createRandomRectangle,
} from "./gameLogic.js";

function makeRect(
    state: GameState,
    x: number,
    y: number,
    speedX: number,
    speedY: number,
    size = 20,
): Rectangle {
    return new Rectangle(x, y, size, size, speedX, speedY, "black", state);
}

describe("GameState initial values", () => {
    it("starts with the correct values", () => {
        const state = new GameState();
        expect(state.points).toBe(0);
        expect(state.speedMultiplier).toBe(1);
        expect(state.sizeMultiplier).toBe(1);
        expect(state.newRectangleCost).toBe(10);
        expect(state.biggerRectanglesCost).toBe(30);
        expect(state.speedUpCost).toBe(50);
    });

    it("cannot buy anything at the start", () => {
        const state = new GameState();
        expect(state.canBuyNewRectangle).toBe(false);
        expect(state.canBuyBiggerRectangles).toBe(false);
        expect(state.canBuySpeedUp).toBe(false);
    });
});

describe("GameState affordability", () => {
    it("New Rectangle is affordable from exactly 10 points", () => {
        const state = new GameState();
        state.points = 9;
        expect(state.canBuyNewRectangle).toBe(false);
        state.points = 10;
        expect(state.canBuyNewRectangle).toBe(true);
    });

    it("Bigger Rectangles is affordable from exactly 30 points", () => {
        const state = new GameState();
        state.points = 29;
        expect(state.canBuyBiggerRectangles).toBe(false);
        state.points = 30;
        expect(state.canBuyBiggerRectangles).toBe(true);
    });

    it("Speed Up is affordable from exactly 50 points", () => {
        const state = new GameState();
        state.points = 49;
        expect(state.canBuySpeedUp).toBe(false);
        state.points = 50;
        expect(state.canBuySpeedUp).toBe(true);
    });
});

describe("GameState buyNewRectangle", () => {
    it("deducts points and increases the cost", () => {
        const state = new GameState();
        state.points = 10;
        expect(state.buyNewRectangle()).toBe(true);
        expect(state.points).toBe(0);
        expect(state.newRectangleCost).toBe(15);
    });

    it("changes nothing when there are too few points", () => {
        const state = new GameState();
        state.points = 9;
        expect(state.buyNewRectangle()).toBe(false);
        expect(state.points).toBe(9);
        expect(state.newRectangleCost).toBe(10);
    });

    it("rounds the cost over multiple purchases (10, 15, 23, 35)", () => {
        const state = new GameState();
        state.points = 1000;
        const costs: number[] = [];
        for (let i = 0; i < 4; i++) {
            costs.push(state.newRectangleCost);
            state.buyNewRectangle();
        }
        expect(costs).toEqual([10, 15, 23, 35]);
        expect(state.points).toBe(1000 - 10 - 15 - 23 - 35);
    });

    it("does not change the other upgrades", () => {
        const state = new GameState();
        state.points = 10;
        state.buyNewRectangle();
        expect(state.biggerRectanglesCost).toBe(30);
        expect(state.speedUpCost).toBe(50);
        expect(state.sizeMultiplier).toBe(1);
        expect(state.speedMultiplier).toBe(1);
    });
});

describe("GameState buyBiggerRectangles", () => {
    it("deducts points and increases cost and size", () => {
        const state = new GameState();
        state.points = 30;
        expect(state.buyBiggerRectangles()).toBe(true);
        expect(state.points).toBe(0);
        expect(state.biggerRectanglesCost).toBe(45);
        expect(state.sizeMultiplier).toBeCloseTo(1.2);
    });

    it("changes nothing when there are too few points", () => {
        const state = new GameState();
        state.points = 29;
        expect(state.buyBiggerRectangles()).toBe(false);
        expect(state.points).toBe(29);
        expect(state.biggerRectanglesCost).toBe(30);
        expect(state.sizeMultiplier).toBe(1);
    });

    it("multiplies the size over multiple purchases", () => {
        const state = new GameState();
        state.points = 1000;
        state.buyBiggerRectangles();
        state.buyBiggerRectangles();
        expect(state.sizeMultiplier).toBeCloseTo(1.44);
        expect(state.biggerRectanglesCost).toBe(68);
    });

    it("does not change the other upgrades", () => {
        const state = new GameState();
        state.points = 30;
        state.buyBiggerRectangles();
        expect(state.newRectangleCost).toBe(10);
        expect(state.speedUpCost).toBe(50);
        expect(state.speedMultiplier).toBe(1);
    });
});

describe("GameState buySpeedUp", () => {
    it("deducts points and increases cost and speed", () => {
        const state = new GameState();
        state.points = 50;
        expect(state.buySpeedUp()).toBe(true);
        expect(state.points).toBe(0);
        expect(state.speedUpCost).toBe(75);
        expect(state.speedMultiplier).toBeCloseTo(1.2);
    });

    it("changes nothing when there are too few points", () => {
        const state = new GameState();
        state.points = 49;
        expect(state.buySpeedUp()).toBe(false);
        expect(state.points).toBe(49);
        expect(state.speedUpCost).toBe(50);
        expect(state.speedMultiplier).toBe(1);
    });

    it("multiplies the speed over multiple purchases", () => {
        const state = new GameState();
        state.points = 1000;
        state.buySpeedUp();
        state.buySpeedUp();
        expect(state.speedMultiplier).toBeCloseTo(1.44);
        expect(state.speedUpCost).toBe(113);
    });

    it("does not change the other upgrades", () => {
        const state = new GameState();
        state.points = 50;
        state.buySpeedUp();
        expect(state.newRectangleCost).toBe(10);
        expect(state.biggerRectanglesCost).toBe(30);
        expect(state.sizeMultiplier).toBe(1);
    });
});

describe("Rectangle size", () => {
    it("drawWidth and drawHeight match the size without a multiplier", () => {
        const state = new GameState();
        const rect = new Rectangle(0, 0, 20, 30, 0, 0, "black", state);
        expect(rect.drawWidth).toBe(20);
        expect(rect.drawHeight).toBe(30);
    });

    it("drawWidth and drawHeight follow the sizeMultiplier", () => {
        const state = new GameState();
        state.sizeMultiplier = 2;
        const rect = new Rectangle(0, 0, 20, 30, 0, 0, "black", state);
        expect(rect.drawWidth).toBe(40);
        expect(rect.drawHeight).toBe(60);
    });

    it("adapts when the multiplier increases later", () => {
        const state = new GameState();
        const rect = makeRect(state, 0, 0, 0, 0);
        expect(rect.drawWidth).toBe(20);
        state.points = 30;
        state.buyBiggerRectangles();
        expect(rect.drawWidth).toBeCloseTo(24);
        expect(rect.drawHeight).toBeCloseTo(24);
    });
});

describe("Rectangle movement", () => {
    it("moves by speed times deltaTime", () => {
        const state = new GameState();
        const rect = makeRect(state, 100, 100, 200, 100);
        rect.update(0.5);
        expect(rect.x).toBeCloseTo(200);
        expect(rect.y).toBeCloseTo(150);
    });

    it("moves left and up with negative speed", () => {
        const state = new GameState();
        const rect = makeRect(state, 100, 100, -200, -100);
        rect.update(0.1);
        expect(rect.x).toBeCloseTo(80);
        expect(rect.y).toBeCloseTo(90);
    });

    it("does not move with a deltaTime of 0", () => {
        const state = new GameState();
        const rect = makeRect(state, 100, 100, 200, 200);
        rect.update(0);
        expect(rect.x).toBe(100);
        expect(rect.y).toBe(100);
    });

    it("takes the speedMultiplier into account", () => {
        const state = new GameState();
        state.speedMultiplier = 2;
        const rect = makeRect(state, 100, 100, 200, 200);
        rect.update(0.1);
        expect(rect.x).toBeCloseTo(140);
        expect(rect.y).toBeCloseTo(140);
    });

    it("gives no points in the middle of the field", () => {
        const state = new GameState();
        const rect = makeRect(state, 500, 400, 200, 200);
        rect.update(0.1);
        expect(state.points).toBe(0);
        expect(rect.speedX).toBe(200);
        expect(rect.speedY).toBe(200);
    });
});

describe("Rectangle wall collision", () => {
    it("bounces off the right wall and gives one point", () => {
        const state = new GameState();
        const rect = makeRect(state, 990, 400, 200, 0);
        rect.update(0.1);
        expect(rect.x).toBe(CANVAS_WIDTH - 20);
        expect(rect.speedX).toBe(-200);
        expect(state.points).toBe(1);
    });

    it("bounces off the left wall and gives one point", () => {
        const state = new GameState();
        const rect = makeRect(state, 5, 400, -200, 0);
        rect.update(0.1);
        expect(rect.x).toBe(0);
        expect(rect.speedX).toBe(200);
        expect(state.points).toBe(1);
    });

    it("bounces off the bottom wall and gives one point", () => {
        const state = new GameState();
        const rect = makeRect(state, 500, 790, 0, 200);
        rect.update(0.1);
        expect(rect.y).toBe(CANVAS_HEIGHT - 20);
        expect(rect.speedY).toBe(-200);
        expect(state.points).toBe(1);
    });

    it("bounces off the top wall and gives one point", () => {
        const state = new GameState();
        const rect = makeRect(state, 500, 5, 0, -200);
        rect.update(0.1);
        expect(rect.y).toBe(0);
        expect(rect.speedY).toBe(200);
        expect(state.points).toBe(1);
    });

    it("gives two points in a corner", () => {
        const state = new GameState();
        const rect = makeRect(state, 990, 790, 200, 200);
        rect.update(0.1);
        expect(rect.speedX).toBe(-200);
        expect(rect.speedY).toBe(-200);
        expect(state.points).toBe(2);
    });

    it("does not bounce again when already moving away from the wall", () => {
        const state = new GameState();
        const rect = makeRect(state, 985, 400, -200, 0);
        rect.update(0);
        expect(rect.speedX).toBe(-200);
        expect(state.points).toBe(0);
    });

    it("does not bounce off the left wall when moving right", () => {
        const state = new GameState();
        const rect = makeRect(state, -5, 400, 200, 0);
        rect.update(0);
        expect(rect.speedX).toBe(200);
        expect(state.points).toBe(0);
    });

    it("takes the enlarged width into account for collisions", () => {
        const state = new GameState();
        state.sizeMultiplier = 2;
        const rect = makeRect(state, 970, 400, 200, 0);
        rect.update(0);
        expect(rect.x).toBe(CANVAS_WIDTH - 40);
        expect(rect.speedX).toBe(-200);
        expect(state.points).toBe(1);
    });

    it("takes the enlarged height into account for collisions", () => {
        const state = new GameState();
        state.sizeMultiplier = 2;
        const rect = makeRect(state, 500, 770, 0, 200);
        rect.update(0);
        expect(rect.y).toBe(CANVAS_HEIGHT - 40);
        expect(rect.speedY).toBe(-200);
        expect(state.points).toBe(1);
    });

    it("collects points across multiple rectangles in the same state", () => {
        const state = new GameState();
        const a = makeRect(state, 990, 400, 200, 0);
        const b = makeRect(state, 5, 400, -200, 0);
        a.update(0.1);
        b.update(0.1);
        expect(state.points).toBe(2);
    });

    it("uses a custom canvas size when provided", () => {
        const state = new GameState();
        const rect = new Rectangle(90, 50, 20, 20, 200, 0, "black", state, 100, 100);
        rect.update(0);
        expect(rect.x).toBe(80);
        expect(rect.speedX).toBe(-200);
        expect(state.points).toBe(1);
    });
});

describe("Rectangle render", () => {
    it("draws with color, position and size", () => {
        const state = new GameState();
        const rect = new Rectangle(10, 20, 30, 40, 0, 0, "red", state);
        const ctx = { fillStyle: "", fillRect: vi.fn() };
        rect.render(ctx as unknown as CanvasRenderingContext2D);
        expect(ctx.fillStyle).toBe("red");
        expect(ctx.fillRect).toHaveBeenCalledTimes(1);
        expect(ctx.fillRect).toHaveBeenCalledWith(10, 20, 30, 40);
    });

    it("draws with the sizeMultiplier applied", () => {
        const state = new GameState();
        state.sizeMultiplier = 2;
        const rect = new Rectangle(10, 20, 30, 40, 0, 0, "red", state);
        const ctx = { fillStyle: "", fillRect: vi.fn() };
        rect.render(ctx as unknown as CanvasRenderingContext2D);
        expect(ctx.fillRect).toHaveBeenCalledWith(10, 20, 60, 80);
    });
});

describe("createRandomRectangle", () => {
    it("creates a rectangle in the top left for a random value of 0", () => {
        const state = new GameState();
        const rect = createRandomRectangle(state, () => 0);
        expect(rect.x).toBe(0);
        expect(rect.y).toBe(0);
    });

    it("creates a rectangle in the bottom right for a random value of 1", () => {
        const state = new GameState();
        const rect = createRandomRectangle(state, () => 1);
        expect(rect.x).toBe(CANVAS_WIDTH - 20);
        expect(rect.y).toBe(CANVAS_HEIGHT - 20);
    });

    it("uses the first random value for x and the second for y", () => {
        const state = new GameState();
        const random = vi.fn().mockReturnValueOnce(0.5).mockReturnValueOnce(0.25);
        const rect = createRandomRectangle(state, random);
        expect(rect.x).toBe(490);
        expect(rect.y).toBe(195);
        expect(random).toHaveBeenCalledTimes(2);
    });

    it("has size 20, speed 200 and the color black", () => {
        const state = new GameState();
        const rect = createRandomRectangle(state, () => 0.5);
        expect(rect.width).toBe(20);
        expect(rect.height).toBe(20);
        expect(rect.speedX).toBe(200);
        expect(rect.speedY).toBe(200);
        expect(rect.color).toBe("black");
    });

    it("always stays inside the field with the real Math.random", () => {
        const state = new GameState();
        for (let i = 0; i < 200; i++) {
            const rect = createRandomRectangle(state);
            expect(rect.x).toBeGreaterThanOrEqual(0);
            expect(rect.x).toBeLessThanOrEqual(CANVAS_WIDTH - 20);
            expect(rect.y).toBeGreaterThanOrEqual(0);
            expect(rect.y).toBeLessThanOrEqual(CANVAS_HEIGHT - 20);
        }
    });

    it("is connected to the given GameState", () => {
        const state = new GameState();
        const rect = createRandomRectangle(state, () => 1);
        rect.update(0.1);
        expect(state.points).toBe(2);
    });
});
