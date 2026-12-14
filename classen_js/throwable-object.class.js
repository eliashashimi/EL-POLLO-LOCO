import { AudioHub } from "./audio-hub.class.js";
import { ImageHub } from "./image-hub.class.js";
import { MoveableObject } from "./moveable-object.class.js";

/**
 * A thrown salsa bottle with flight, rotation, splash, and removal states.
 * @extends MoveableObject
 */
export class ThrowableObject extends MoveableObject {
    throwBottleAir = true;
    throwBottleCount = 0;
    throwBottleRemoved = false;
    bottleSplashed = false;
    bottleSplashStart = false;
    bottleSplashedEnd = false;
    bottleContact = false;

    height = 60;
    width = 60;

    offset = {
        left: 20,
        top: 20,
        right: 20,
        bottom: 20,
    };
    /**
     * Creates a thrown bottle at the given position and starts its flight and animation.
     * @param {number} x Horizontal start position.
     * @param {number} y Vertical start position.
     * @param {boolean} direction Whether the bottle is thrown to the left (mirrored).
     */
    constructor(x, y, direction) {
        super().loadImage(ImageHub.SALSA_BOTTLE.salsaBottle[0]);
        this.loadImages(ImageHub.SALSA_BOTTLE.onground);
        this.loadImages(ImageHub.SALSA_BOTTLE.rotation);
        this.loadImages(ImageHub.SALSA_BOTTLE.splash);
        this.x = x;
        this.y = y;
        this.otherDirection = direction;
        this.getRealFrame();
        this.throw();
        this.speedY = 20;
        this.amount = 0;
        this.animate();
    }

    /**
     * Starts projectile motion and triggers a splash on ground contact.
     * @returns {void}
     */
    throw() {
        this.amount--;
        this.applyGravity();
        this.throwInterval = setInterval(() => {
            if (window.isGamePaused) return;
            if (this.otherDirection == true) {
                this.x -= 20;
            } else {
                this.x += 20;
            }
            if (this.y >= 430) {
                this.y = 430;
                this.splash();
            }
        }, 1000 / 30);
    }

    /**
     * Checks whether the bottle is still in the air and has not splashed.
     * @returns {boolean} True if the bottle is airborne.
     */
    isAboveGround() {
        return this.y < 430 && !this.bottleSplashed;
    }

    /**
     * Stops the flight, marks the bottle as splashed, and plays the breaking sound.
     * @returns {void}
     */
    splash() {
        if (!this.bottleSplashed) {
            this.bottleSplashed = true;
            this.throwBottleAir = false;
            this.speedY = 0;
            clearInterval(this.throwInterval);
            AudioHub.PLAY_ONE(AudioHub.BOTTLE_BREAK);
        }
    }

    /**
     * Animates rotation during flight and splash frames after impact.
     * @returns {void}
     */
    animate() {
        let splashIndex = 0;

        this.animateInterval = setInterval(() => {
            if (this.throwBottleAir && !this.bottleSplashed) {
                this.playAnimation(ImageHub.SALSA_BOTTLE.rotation);
            } else if (this.bottleSplashed && !this.throwBottleRemoved) {
                if (splashIndex < ImageHub.SALSA_BOTTLE.splash.length) {
                    this.img = this.imageCache[ImageHub.SALSA_BOTTLE.splash[splashIndex]];
                    splashIndex++;
                } else {
                    this.throwBottleRemoved = true;
                    clearInterval(this.animateInterval);
                }
            }
        }, 1000 / 20);
    }
}
