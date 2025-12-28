import type { EnemySpriteKeys } from '@/types'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const distance = 150
const price = 10 // большая награда

// Танк-зомби - медленный но очень живучий
export default class TankZombie extends Enemy {
    public static spriteKeys: EnemySpriteKeys = {
        walk: 'zombieFemaleWalk',
        die: 'zombieFemaleDie',
        attack: 'zombieFemaleAttack',
    }

    private constructor(
        public readonly scene: GameScene,
        public readonly zIndex: number,
        public readonly x: number,
        public readonly y: number,
    ) {
        super(scene, x, y, zIndex, TankZombie.spriteKeys, price, {
            maxHealth: 300, // очень много здоровья
            speed: 1, // обычная скорость
            scale: 1.3, // больше размер
            tint: 0x8888ff, // синеватый оттенок
        })
    }

    public static spawn(amount: number, scene: GameScene, offset: number = 0): TankZombie[] {
        const result = []

        for (let i = 0; i < amount; i++) {
            const x = -((i + offset) * distance) - 200
            const y = 150

            const zombie = new TankZombie(scene, i + offset, x, y)
            zombie.create()

            result.push(zombie)
        }

        return result
    }
}
