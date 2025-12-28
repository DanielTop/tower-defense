import Button from '@/Models/Buttons/Button'
import { HEIGHT } from '@/config'
import FireTower from '@/Models/Tower/FireTower'
import GameScene from '@/Scenes/GameScene'

const imageKey = 'fireTowerButton' as const

export default class FireTowerButton extends Button {
    public constructor(scene: GameScene) {
        const x = 780
        const y = HEIGHT - 100

        super(scene, FireTower.price, x, y, imageKey)
    }

    public static spawn(scene: GameScene): FireTowerButton {
        const button = new FireTowerButton(scene)
        button.create()

        return button
    }
}
