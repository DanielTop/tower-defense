import Button from '@/Models/Buttons/Button'
import { HEIGHT } from '@/config'
import CannonTower from '@/Models/Tower/CannonTower'
import GameScene from '@/Scenes/GameScene'

const imageKey = 'cannonTowerButton' as const

export default class CannonTowerButton extends Button {
    public constructor(scene: GameScene) {
        const x = 500
        const y = HEIGHT - 100

        super(scene, CannonTower.price, x, y, imageKey)
    }

    public static spawn(scene: GameScene): CannonTowerButton {
        const button = new CannonTowerButton(scene)
        button.create()

        return button
    }
}
