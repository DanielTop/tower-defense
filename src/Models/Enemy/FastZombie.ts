import type { EnemySpriteKeys } from '@/types'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const distance = 135
const price = 4 // немного больше награды

// Быстрый зомби - быстрый но слабый
export default class FastZombie extends Enemy {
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
        super(scene, x, y, zIndex, FastZombie.spriteKeys, price, {
            maxHealth: 50, // меньше здоровья
            speed: 2, // быстрее в 2 раза
            scale: 0.8, // немного меньше
            tint: 0x88ff88, // зеленоватый оттенок
        })
    }

    public static spawn(amount: number, scene: GameScene, offset: number = 0): FastZombie[] {
        const result = []

        for (let i = 0; i < amount; i++) {
            const x = -((i + offset) * distance) - 100
            const y = 150

            const zombie = new FastZombie(scene, i + offset, x, y)
            zombie.create()

            result.push(zombie)
        }

        return result
    }
}
