import type { EnemySpriteKeys } from '@/types'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const price = 50 // огромная награда

// Босс-зомби - появляется на последних волнах
export default class BossZombie extends Enemy {
    public static spriteKeys: EnemySpriteKeys = {
        walk: 'zombieWalk',
        die: 'zombieDie',
        attack: 'zombieAttack',
    }

    private constructor(
        public readonly scene: GameScene,
        public readonly zIndex: number,
        public readonly x: number,
        public readonly y: number,
    ) {
        super(scene, x, y, zIndex, BossZombie.spriteKeys, price, {
            maxHealth: 1000, // босс очень живучий
            speed: 1,
            scale: 1.8, // большой размер
            tint: 0xff4444, // красный оттенок
        })
    }

    public static spawn(scene: GameScene): BossZombie {
        const x = -500
        const y = 150

        const zombie = new BossZombie(scene, 100, x, y)
        zombie.create()

        return zombie
    }
}
