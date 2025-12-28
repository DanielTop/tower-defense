import type { EnemySpriteKeys } from '@/types'
import Enemy from '@/Models/Enemy/Enemy'
import GameScene from '@/Scenes/GameScene'

const distance = 180
const price = 8

// Летающий враг - быстрый, игнорирует наземные башни
export default class FlyingEnemy extends Enemy {
    public static spriteKeys: EnemySpriteKeys = {
        walk: 'zombieFemaleWalk', // используем женский спрайт
        die: 'zombieFemaleDie',
        attack: 'zombieFemaleAttack',
    }

    private constructor(
        public readonly scene: GameScene,
        public readonly zIndex: number,
        public readonly x: number,
        public readonly y: number,
    ) {
        super(scene, x, y - 30, zIndex + 100, FlyingEnemy.spriteKeys, price, {
            maxHealth: 60,
            speed: 2, // быстрее обычных
            scale: 0.8, // меньше размером
            tint: 0xffaaff, // фиолетовый оттенок
            flying: true,
        })
    }

    public static spawn(amount: number, scene: GameScene, offset: number = 0): FlyingEnemy[] {
        const result = []

        for (let i = 0; i < amount; i++) {
            const x = -((i + offset) * distance) - 200
            const y = 150

            const enemy = new FlyingEnemy(scene, i + offset, x, y)
            enemy.create()

            result.push(enemy)
        }

        return result
    }
}
