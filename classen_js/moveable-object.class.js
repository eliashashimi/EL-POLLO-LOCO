import { DrawableObject } from "./drawable-object.class.js";
import { IntervalHub } from "./interval-hub.class.js";

/**
 * Drawable object with gravity, movement, collision, health, and animation support.
 * @extends DrawableObject
 */
export class MoveableObject extends DrawableObject {
    speed = 0.15;
    speedY = 0;
    acceleration = 2.5;
    energy = 100;
    addCoin = 0;
    addBottle = 0;
    lastHit = -1;
    isDeadEnemy = false;
    movementInterval;
    amount;

    offset = {
        top: 100,
        right: 30,
        bottom: 0,
        left: 30,
    };

    /**
     * Initializes the drawable base state.
     */
    constructor() {
        super();
    }

    /**
     * Applies recurring vertical acceleration while the object is airborne.
     * @returns {void}
     */
    applyGravity() {
        IntervalHub.startInterval(() => {
            if (window.isGamePaused) return;
            if (this.isAboveGround() || this.speedY > 0) {
                this.y -= this.speedY;
                this.speedY -= this.acceleration;
            }
        }, 1000 / 25);
    }

    /**
     * Checks whether the object is above its ground level.
     * @returns {boolean} True if the object is in the air.
     */
    isAboveGround() {
        return this.y < 135;
    }

    /**
     * Checks whether this object's collision frame overlaps the frame of another object.
     * @param {MoveableObject} mO Object to compare against.
     * @returns {boolean} True if the frames overlap.
     */
    isColliding(mO) {
        return this.rX + this.rW > mO.rX && this.rY + this.rH > mO.rY && this.rX < mO.rX + mO.rW && this.rY < mO.rY + mO.rH;
    }

    /**
     * Reduces energy by 10 (never below 0) and records the time of the latest hit.
     * @returns {void}
     */
    hit() {
        this.energy -= 10;
        this.lastHit = new Date().getTime();
        if (this.energy < 0) {
            this.energy = 0;
        }
    }

    /**
     * Reduces the bottle counter while keeping the upper bound intact.
     * @returns {void}
     */
    removeBottle() {
        this.removeBottle -= 10;
        if (this.addBottle > 100) {
            this.addBottle = 100;
        }
    }

    /**
     * Checks whether the object was hit within the last second.
     * @returns {boolean} True if the last hit is less than one second ago.
     */
    isHurt() {
        let timePassed = new Date().getTime() - this.lastHit;
        timePassed = timePassed / 1000;
        return timePassed < 1;
    }

    /**
     * Checks whether the object has no energy left.
     * @returns {boolean} True if the energy is 0.
     */
    isDead() {
        return this.energy === 0;
    }

    /**
     * Stops enemy movement and optionally replaces its image with a death image.
     * @param {string} [deadImagePath] Image shown after defeat.
     * @returns {void}
     */
    killEnemy(deadImagePath) {
        this.isDeadEnemy = true;
        this.speed = 0;

        if (this.movementInterval) {
            IntervalHub.stopInterval(this.movementInterval);
        }
        if (deadImagePath) {
            this.loadImage(deadImagePath);
        }
    }

    /**
     * Moves the object right by its current speed.
     * @returns {void}
     */
    moveRight() {
        if (window.isGamePaused) return;
        this.x += this.speed;
        this.otherDirection = false;
    }

    /**
     * Starts a recurring leftward movement interval.
     * @returns {void}
     */
    moveLeft() {
        this.movementInterval = IntervalHub.startInterval(() => {
            if (window.isGamePaused) return;
            this.x -= this.speed;
        }, 1000 / 60);
    }

    /**
     * Gives the object an upward jump velocity.
     * @returns {void}
     */
    jump() {
        this.speedY = 25;
    }

    /**
     * Displays the next frame from an image sequence.
     * @param {string[]} images Animation image paths.
     * @returns {void}
     */
    playAnimation(images) {
        const i = this.currentImage % images.length;
        let path = images[i];
        this.img = this.imageCache[path];
        this.currentImage++;
    }
}
