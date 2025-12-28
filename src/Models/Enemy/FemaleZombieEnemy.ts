import type { EnemySpriteKeys } from '@/types'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const distance = 135
const price = 5 // немного дороже

export default class FemaleZombieEnemy extends Enemy {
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
        super(scene, x, y, zIndex, FemaleZombieEnemy.spriteKeys, price)
    }

    public static spawn(amount: number, scene: GameScene, offset: number = 0): FemaleZombieEnemy[] {
        const result = []

        for (let i = 0; i < amount; i++) {
            const x = -((i + offset) * distance) - 50
            const y = 150

            const zombie = new FemaleZombieEnemy(scene, i + offset, x, y)
            zombie.create()

            result.push(zombie)
        }

        return result
    }
}
