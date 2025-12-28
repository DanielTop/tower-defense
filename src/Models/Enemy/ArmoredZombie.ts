import type { EnemySpriteKeys } from '@/types'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const distance = 150
const price = 12

// Бронированный зомби - 50% снижение урона
export default class ArmoredZombie extends Enemy {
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
        super(scene, x, y, zIndex, ArmoredZombie.spriteKeys, price, {
            maxHealth: 150,
            speed: 1,
            scale: 1.1,
            tint: 0x666666, // серый металлический оттенок
            armor: 50, // 50% снижение урона
        })
    }

    public static spawn(amount: number, scene: GameScene, offset: number = 0): ArmoredZombie[] {
        const result = []

        for (let i = 0; i < amount; i++) {
            const x = -((i + offset) * distance) - 200
            const y = 150

            const zombie = new ArmoredZombie(scene, i + offset, x, y)
            zombie.create()

            result.push(zombie)
        }

        return result
    }
}
